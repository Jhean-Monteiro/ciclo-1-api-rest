import { ListTasksFilters, Task } from "../types/task.js";

// contrato que qualquer armazenamento de tarefas deve cumprir
export interface TaskRepository {
    // retorna tarefas aplicando filtros opcionais
    findAll(filters?: ListTasksFilters): Promise<Task[]>

    findById(id: string): Promise<Task | null>

    findByTitle(title:string): Promise<Task | null>

    create(task: Task): Promise<Task>

    save(task: Task): Promise<Task>

    delete(id: string): Promise<boolean>
}