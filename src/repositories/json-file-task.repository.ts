import fs from "node:fs/promises" // funções assíncronas de arquivos e pastas nativas do Node
import path from "node:path"; // utilitario nativo de caminhos (dirname, resolve)
import type { ListTasksFilters, Task } from "../types/task.js"; // importa os tipos neutros de tarefa e filtros
import type { TaskRepository } from "./task.repository.js"; // importa o mesmo contrato que InMemoryTaskRepository já assinou


// repositório concreto que persiste as tarefas em um arquivo JSON no disco
export class JsonFileTaskRepository implements TaskRepository {
    // caminho absoluto do arquivo JSON (padrão: <raiz-do-projeto/data/tasks.json>)
    private readonly filePath: string;


    constructor(filepath = path.resolve(process.cwd(), "data", "tasks.json")) {
        this.filePath = filepath
    }


    // lê todas as tarefas do disco; se o arquivo ainda não existir (ENOENT), devolve lista vazia
    private async readTasks(): Promise<Task[]> {
        try {
            const content = await fs.readFile(this.filePath, "utf-8");
            return JSON.parse(content) as Task[]
        } catch (error) {
            // ENOENT = arquivo ainda não existe -> começa com array vazio
            if ((error as NodeJS.ErrnoException).code === "ENOENT") {
                return []
            }
            // qualquer outro erro real (ex: falta de permissão) é passado adiante
            throw error;
        }
    }

    // garante que a pasta data/ existe e grava o array formatado em JSON no disco
    private async writeTasks(tasks: Task[]): Promise<void> {
        await fs.mkdir(path.dirname(this.filePath), {recursive: true});
        await fs.writeFile(this.filePath, JSON.stringify(tasks, null, 2), "utf-8");
    }


    // lista tarefas do disco aplicando os filtros opcionais
    async findAll(filters?: ListTasksFilters): Promise<Task[]> {
        // carrega todas as tarefas salvas em data/tasks.json
        let filtered = await this.readTasks();

        // aplica filtro booleano de status, se informado
        if (filters?.done !== undefined) {
            filtered = filtered.filter((task) => task.done === filters.done)
        }

        // aplica filtro por trecho de texto no título
        if (filters?.search) {
            const term = filters.search.trim().toLowerCase()
            filtered = filtered.filter((task) => task.title.toLowerCase().includes(term))
        }
        
        // aplica filtro por prioridade se informado
        if (filters?.priority) {
            filtered = filtered.filter((task) => task.priority === filters.priority)
        }

        return filtered;
    }

    // busca uma tarefa pelo ID no arquivo JSON
    async findById(id: string): Promise<Task | null> {
        const tasks = await this.readTasks();
        return tasks.find((item) => item.id === id) ?? null
    }

    // busca uma tarefa pelo titulo ignorando maiúsculas/minusculas
    async findByTitle(title: string): Promise<Task | null> {
        const tasks = await this.readTasks();
        const normalized = title.trim().toLowerCase();
        return tasks.find((item) => item.title.toLowerCase() === normalized) ?? null;
    }

    async create(task: Task): Promise<Task> {
        const tasks = await this.readTasks();
        tasks.push({...task});
        await this.writeTasks(tasks);
        return { ...task }
    }

    // localiza a tarefa pelo ID, substitui e regrava o arquivo JSON
    async save(task: Task): Promise<Task> {
        const tasks = await this.readTasks();
        const index = tasks.findIndex((item) => item.id === task.id)
        if (index !== -1) {
            tasks[index] = {...task};
            await this.writeTasks(tasks);
        }
        return {...task}
    }

    // remove a tarefa pelo ID e regrava o arquivo JSON
    async delete(id:string): Promise<boolean> {
        const tasks = await this.readTasks();
        const index = tasks.findIndex((item) => item.id === id);
        if (index === -1) {
            return false;
        }

        tasks.splice(index, 1);
        await this.writeTasks(tasks);
        return true;
    }
}