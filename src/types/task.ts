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

