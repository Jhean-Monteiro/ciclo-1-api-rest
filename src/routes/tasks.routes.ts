import { randomUUID } from "node:crypto"; // função geradora de UUID v4 do módulo nativo de criptografia do node
import { Router } from "express"; // construtor de mini-roteadores do Express
import { validateBody } from "../middlewares/validate-body.js";
import {
  createTaskSchema,
  patchTaskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type PatchTaskInput,
  type UpdateTaskInput,
} from "../schemas/task.schema.js";

import { ConflictError, NotFoundError } from "../errors/app-error.js";

// formato tipado de uma tarefa armazenada pela API
export interface Task {
    id: string
    title: string
    done: boolean
    createdAt: string
    priority: "low" | "medium" | "high"
}

// cria o roteador isolado responsável pelas rotas de /tasks
export const tasksRouter = Router();

// armazenamento temporário em memória
const tasks: Task[] = [];

// GET /tasks - lista as tarefas, com filtros opcionais via query (?done=true&search=texto)
tasksRouter.get("/", (req, res) => {
    const {done, search, priority} = req.query; // extrai os parâmetros opcionais vindos depois do "?" na url

    let filtered = tasks; // começa apontando para a lista completa antes de aplicar os filtros

    // se o cliente enviou ?done=true ou ?done=false, filtra pelo status booleano
    if (done === "true" || done === "false") {
        // converte a string da URL ("true" ou "false") para booleano real
        const doneBool = done === "true";
        // mantém apenas tarefas com o status pedido
        filtered = filtered.filter((task) => task.done === doneBool);
    }

    // se o cliente enviou ?search=texto, filtra tarefas cujo título contém o termo buscado
    if (typeof search === "string" && search.trim() !== "") {
        const term = search.trim().toLocaleLowerCase(); // normaliza o termo de busca para minúsculas sem espaços extras nas pontas

        filtered = filtered.filter((task) => task.title.toLocaleLowerCase().includes(term));
    }

    if (priority === "low" || priority === "medium" || priority === "high") {
        filtered = filtered.filter((task) => task.priority === priority);

    }

    // devolve status 200 OK com a lista final em JSON
    res.status(200).json(filtered)
})


// GET /tasks/:id - busca uma única tarefa pelo ID informado no caminho da URL
tasksRouter.get("/:id", (req, res) => {
    const {id} = req.params; // lê o parâmetro dinâmico ":id" vindo da URL
    const task = tasks.find((item) => item.id === id);
    
    // se não encontrar, lança NotFoundError
    if (!task) {
        throw new NotFoundError("Tarefa não encontrada")
    }

    res.status(200).json(task)
})


// POST /tasks - cria uma nova tarefa validando o corpo com validateBody(createTaskSchema)
tasksRouter.post("/", validateBody(createTaskSchema), (req, res) => {
    const { title, priority } = req.body as CreateTaskInput;
    const alreadyExists = tasks.some(
        (item) => item.title.toLocaleLowerCase() === title.toLocaleLowerCase()
    )

    if (alreadyExists) {
        throw new ConflictError("Já existe uma tarefa com este título");
    }

    const newTask: Task = {
        id: randomUUID(),
        title,
        done: false,
        createdAt: new Date().toISOString(),
        priority
    }

    tasks.push(newTask);

    // devolve 201 Created
    res.status(201).json(newTask)
})


// PUT /tasks/:id - substitui TODOS os campos editáveis da tarefa (title e done obrigatórios)
tasksRouter.put("/:id", validateBody(updateTaskSchema), (req, res) => {
    // lê o ID vindo do caminho da URL
    const { id } = req.params;
    // busca a tarefa correspondente no array
    const task = tasks.find((item) => item.id === id);

    // se não existir tarefa com esse ID, lança erro 404
    if (!task) {
        throw new NotFoundError("Tarefa não encontrada")
    }

    const { title, done, priority } = req.body as UpdateTaskInput;
    task.title = title;
    task.done = done;
    task.priority = priority;

    // devolve status 200 OK com a tarefa atualizada
    res.status(200).json(task)
})

// PATCH /tasks/:id - atualiza PARCIALMENTE apenas os campos enviados (title e/ou done)
tasksRouter.patch("/:id", validateBody(patchTaskSchema), (req, res) => {
    // lê o ID vindo do caminho da URL
    const { id } = req.params;
    // busca a tarefa correspondente no array
    const task = tasks.find((item) => item.id === id);

    // se não existir tarefa com esse ID, lança erro 404 Not Found
    if (!task) {
        throw new NotFoundError("Tarefa não encontrada")
    }

    const { title, done, priority } = req.body as PatchTaskInput;
    if (title !== undefined) task.title = title;
    if (done !== undefined) task.done = done;
    if (priority !== undefined) task.priority = priority;

    // devolve status 200 OK com a tarefa parcialmente atualizada
    res.status(200).json(task)
})

// DELETE /tasks/:id - remove a tarefa da lista e devolve 204 No Content (sem corpo)
tasksRouter.delete("/:id", (req, res) => {
    // lê o ID vindo do caminho da URL
    const {id} = req.params;
    // descobre a posição (indice) da tarefa no array (-1 se não existir)
    const index = tasks.findIndex((item) => item.id === id);

    // se não encontrou, lança erro 404 Not Found
    if (index === -1) {
        throw new NotFoundError("Tarefa não encontrada")
    }

    // remove 1 elemento na posição encontrada
    tasks.splice(index, 1);

    // devolve status 204 No Content sem corpo JSON
    res.status(204).send()
})