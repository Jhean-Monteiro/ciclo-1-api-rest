import type { Request, Response } from "express";
import type { CreateTaskInput, PatchTaskInput, UpdateTaskInput } from "../schemas/task.schema.js";
import type { TaskService } from "../services/task.service.js";
import type { ListTasksFilters, TaskPriority } from "../types/task.js";

// camada controller: traduz requisições HTTP (req/res) para o TaskService
export class TaskController {
    constructor(private readonly service: TaskService) {}

    // GET /tasks
    list = async (req: Request, res: Response): Promise<void> => {
        const {done, search, priority} = req.query;
        const filters: ListTasksFilters = {}

        if (done === "true" || done === "false") {
            filters.done = done === "true";
        }

        if (typeof search === "string" && search.trim() !== "") {
            filters.search = search
        }

        if (priority === "low" || priority === "medium" || priority === "high") {
           filters.priority = priority as TaskPriority;
        }

        const tasks = await this.service.list(filters);
        res.status(200).json(tasks)
    }


    // GET /tasks/:id - lê o ID da url, busca pelo service e devolve 200 ok
    getById = async (req: Request, res: Response): Promise<void> => {
        const id = String(req.params.id);
        const task = await this.service.getById(id);
        res.status(200).json(task);
    }


    // POST /tasks - entrega o body validado pelo zod ao service e devolve 201 Created
    create = async (req: Request, res:Response): Promise<void> => {
        const input = req.body as CreateTaskInput;
        const newTask = await this.service.create(input);
        res.status(201).json(newTask)
    }


    // PUT /tasks/:id - substitui a tarefa inteira via service e devolve 200 OK
    replace = async (req:Request, res:Response): Promise<void> => {
        const id = String(req.params.id);
        const input = req.body as UpdateTaskInput;
        const updated = await this.service.replace(id, input)
        res.status(200).json(updated);
    }


    // PATCH /tasks/:id - atualiza parcialmente via service e devolve 200 OK
    patch = async (req: Request, res: Response): Promise<void> => {
        const id = String(req.params.id);
        const input = req.body as PatchTaskInput;
        const updated = await this.service.patch(id, input);
        res.status(200).json(updated)
    }


    // DELETE /tasks/:id - remove a tarefa via service e devolve 204 No Content
    remove = async (req:Request, res:Response): Promise<void> => {
        const id = String(req.params.id);
        await this.service.remove(id);
        res.status(204).send();
    }

    // GET /tasks/stats - devolve as estatísticas consolidadas das tarefas
    stats = async (_req: Request, res: Response): Promise<void> => {
        const stats = await this.service.getStats()
        res.status(200).json(stats)
    }
}