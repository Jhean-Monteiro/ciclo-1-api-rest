import type { ListTasksFilters, Task } from "../types/task.js";
import type { TaskRepository } from "./task.repository.js";

export class InMemoryTaskRepository implements TaskRepository {
    private tasks: Task[] = []

    async findAll(filters?: ListTasksFilters): Promise<Task[]> {
        let filtered = this.tasks

        // filtra por status concluído/pendente se informado
        if (filters?.done !== undefined) {
            filtered = filtered.filter((task) => task.done === filters.done)
        }

        // filtra por trecho do título ignorando maiúsculas/minúsculas
        if (filters?.search) {
            const term = filters.search.trim().toLocaleLowerCase()
            filtered = filtered.filter((task) => task.title.toLowerCase().includes(term))
        }

        // filtra por prioridade se informado
        if (filters?.priority) {
            filtered = filtered.filter((task) => 
                task.priority === filters.priority
            )
        }

        // devolve uma cópia
        return [...filtered]
    }

    async findById(id: string): Promise<Task | null> {
        const task = this.tasks.find((item) => 
            item.id === id
        )
        return task ?? null;
    }

    async findByTitle(title: string): Promise<Task | null> {
        const normalized = title.trim().toLowerCase();
        const task = this.tasks.find((item) => 
            item.title.toLowerCase() === normalized
        )
        return task ?? null;
    }

    async create(task: Task): Promise<Task> {
        this.tasks.push({...task});
        return {...task}
    }

    async save(task: Task): Promise<Task> {
        const index = this.tasks.findIndex((item) => item.id === task.id)

        if (index !== -1) {
            this.tasks[index] = {...task}
        }

        return {...task}
    }

    async delete(id: string): Promise<boolean> {
        const index = this.tasks.findIndex((item) => item.id === id)
        if (index === -1) {
            return false
        }

        this.tasks.splice(index, 1)
        return (true)
    }
}