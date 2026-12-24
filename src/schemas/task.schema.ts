import {z} from "zod"; // importa o objeto principal "z" da lib externa zod

// define as regras de validação para criar uma nova tarefa (POST /tasks)
export const createTaskSchema = z.object({
    title: z
        .string({ error: `O campo "title" é obrigatório e deve ser um texto.` })
        .trim()
        .min(1, 'O campo "title" não pode estar vazio')
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

// regras para substituição completa (PUT /tasks/:id): exige title e done
export const updateTaskSchema = z.object({
    title: z
        .string({ error: "O campo 'title' é obrigatório e deve ser um texto" })
        .trim()
        .min(1, 'O campo "title" não pode estar vazio.'),
    done: z.boolean({ error: 'O campo "done" é obrigatório e deve ser boolean' }),
});

// regras para atualização parcial (PATCH /tasks/:id): ambos opcionais
export const patchTaskSchema = updateTaskSchema.partial();

// tipos typescript gerados automaticamente a partir dos schemas
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type PatchTaskInput = z.infer<typeof patchTaskSchema>;