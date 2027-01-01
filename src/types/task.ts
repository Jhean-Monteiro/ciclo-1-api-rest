export type TaskPriority = "low" | "medium" | "high";


export interface Task {
    id: string;
    title: string;
    done: boolean;
    createdAt: string;
    priority: TaskPriority;
}


// filtros opcionais ao listar tarefas
export interface ListTasksFilters {
    done?: boolean;
    search?: string;
    priority?: TaskPriority;
}

export interface TaskStats {
    total: number,
    completed: number,
    pending: number,
    byPriority: {
        low: number,
        medium: number,
        high: number
    }
}