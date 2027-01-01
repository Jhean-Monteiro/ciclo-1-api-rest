import { randomUUID } from "node:crypto";
import { ConflictError, NotFoundError } from "../errors/app-error.js";
import type { TaskRepository } from "../repositories/task.repository.js";
import type { CreateTaskInput, PatchTaskInput, UpdateTaskInput } from "../schemas/task.schema.js";
import type { ListTasksFilters, Task, TaskStats } from "../types/task.js";


// camada Service: concentra regras de negócio de tarefas, 100% livre do Express
export class TaskService {
    constructor(private readonly repository: TaskRepository) {}

    async list(filters?: ListTasksFilters): Promise<Task[]> {
        return this.repository.findAll(filters)
    }

    async getById(id: string): Promise<Task> {
        const task = await this.repository.findById(id);
        if (!task) {
            throw new NotFoundError("Tarefa não encontrada")
        }
        return task;
    }

    async create(input: CreateTaskInput): Promise<Task> {
        const existing = await this.repository.findByTitle(input.title)
        if (existing) {
            throw new ConflictError("Já existe uma tarefa com este título.")
        }

        const newTask: Task = {
            id: randomUUID(),
            title: input.title,
            done: false,
            createdAt: new Date().toISOString(),
            priority: input.priority
        };

        return this.repository.create(newTask)
    }

    async replace(id: string, input: UpdateTaskInput): Promise<Task> {
        const existingTask = await this.getById(id);

        // impede de renomear para um título que já pertence a outra tarefa (id diferente)
        const taskWithSameTitle = await this.repository.findByTitle(input.title);
        if (taskWithSameTitle && taskWithSameTitle.id !== id) {
            throw new ConflictError("Já existe outra tarefa com este título");
        }

        // monta o objeto atualizado
        const updated: Task = {
            ...existingTask,
            title: input.title,
            done: input.done,
            priority: input.priority
        }

        return this.repository.save(updated);
    }

    async patch(id: string, input: PatchTaskInput): Promise<Task> {
        // garante que a tarefa existe. se não, lança 404
        const existingTask = await this.getById(id);

        // se o cliente enviou um novo título, checa conflito com outra tarefa
        if (input.title !== undefined) {
            const taskWithSameTitle = await this.repository.findByTitle(input.title);
            if (taskWithSameTitle && taskWithSameTitle.id !== id) {
                throw new ConflictError("Já existe tarefa com este titulo.")
            }
        }

        const updated: Task = {
            ...existingTask,
            title: input.title ?? existingTask.title,
            done: input.done ?? existingTask.done,
            priority: input.priority ?? existingTask.priority
        }

        return this.repository.save(updated);
    }

    async remove(id: string): Promise<void> {
        const deleted = await this.repository.delete(id)
        if (!deleted) {
            throw new NotFoundError("Tarefa não encontrada.")
        }
    }

    async getStats(): Promise<TaskStats> {
        const tasks = await this.repository.findAll()
        const stats: TaskStats = {
            "total": 0,
            "completed": 0,
            "pending": 0,
            "byPriority": {
                "low": 0,
                "medium": 0,
                "high": 0
            }
        } 

        for (const task of tasks) {
            stats.total++

            if (task.done) {
                stats.completed++
            } else {
                stats.pending++
            }

            if (task.priority) {
                stats.byPriority[task.priority]++
            }
        }

        return stats
    }
}