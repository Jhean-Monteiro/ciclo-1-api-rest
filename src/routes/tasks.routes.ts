import { randomUUID } from "node:crypto"; // função geradora de UUID v4 do módulo nativo de criptografia do node
import { Router } from "express"; // construtor de mini-roteadores do Express

// formato tipado de uma tarefa armazenada pela API
export interface Task {
    id: string
    title: string
    done: boolean
    createdAt: string
}

// cria o roteador isolado responsável pelas rotas de /tasks
export const tasksRouter = Router();

// armazenamento temporário em memória
const tasks: Task[] = [];

// GET /tasks - lista as tarefas, com filtros opcionais via query (?done=true&search=texto)
tasksRouter.get("/", (req, res) => {
    const {done, search} = req.query; // extrai os parâmetros opcionais vindos depois do "?" na url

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

    // devolve status 200 OK com a lista final em JSON
    res.status(200).json(filtered)
})


// GET /tasks/:id - busca uma única tarefa pelo ID informado no caminho da URL
tasksRouter.get("/:id", (req, res) => {
    const {id} = req.params; // lê o parâmetro dinâmico ":id" vindo da URL
    const task = tasks.find((item) => item.id === id);
    
    // se não encontrar, devolve 404 Not Found e encerra a função com return
    if (!task) {
        res.status(404).json({error: "Tarefa não encontrada."}); 
        return;
    }

    res.status(200).json(task)
})


// POST /tasks - cria uma nova tarefa a partir do corpo JSON (req.body)
tasksRouter.post("/", (req, res) => {
    // extrai o campo title enviando no corpo JSON (se req.body existir)
    const title = req.body?.title;

    // valida se o título é uma string não vazia; caso contrário devolve 400 Bad Request
    if (typeof title !== "string" || title.trim() === "") {
        res.status(400).json({error: "O campo 'title' é obrigatório e deve ser um texto não vazio."});
        return;
    }

    // monta o novo objeto de tarefa com ID único e data atual
    const newTask: Task = {
        id: randomUUID(),
        title: title.trim(),
        done: false,
        createdAt: new Date().toISOString()
    }

    // adiciona a nova tarefa no array em memória
    tasks.push(newTask);

    // devolve status 201 Created com o recurso recém-criado
    res.status(201).json(newTask)
})


// PUT /tasks/:id - substitui TODOS os campos editáveis da tarefa (title e done obrigatórios)
tasksRouter.put("/:id", (req, res) => {
    // lê o ID vindo do caminho da URL
    const {id} = req.params;
    // busca a tarefa correspondente no array
    const task = tasks.find((item) => item.id === id);

    // se não existir tarefa com esse ID, devolve 404 Not Found
    if (!task) {
        res.status(404).json({error: "Tarefa não encontrada."});
        return;
    }

    // extrai os dois campos obrigatórios de uma substituição completa (PUT)
    const title = req.body?.title
    const done =req.body?.done

    // valida que title é texto não vazio e done é booleano real (true ou false)
    if (typeof title !== "string" || title.trim() === "" || typeof done !== "boolean") {
        res.status(400).json({
            error: 'PUT exige todos os campos: "title" (string não vazia) e "done" (boolean).'
        })
        return;
    }

    // substitui os campos editáveis da tarefa
    task.title = title.trim();
    task.done = done;

    // devolve status 200 OK com a tarefa atualizada
    res.status(200).json(task)
})

// PATCH /tasks/:id - atualiza PARCIALMENTE apenas os campos enviados (title e/ou done)
tasksRouter.patch("/:id", (req, res) => {
    // lê o ID vindo do caminho da URL
    const {id} = req.params;
    // busca a tarefa correspondente no array
    const task = tasks.find((item) => item.id === id);

    // se não existir tarefa com esse ID, devolve 404 Not Found
    if (!task) {
        res.status(404).json({ error: "Tarefa não encontrada." });
        return;
    }

    // lê os campos opcionais enviados no corpo JSON
    const title = req.body?.title;
    const done = req.body?.done;

    // se o cliente enviou "title", valida e atualiza somente o titulo
    if (title !== undefined) {
        if (typeof title !== "string" || title.trim() === "") {
            res.status(400).json({ error: 'O campo "title" deve ser um texto não vazio.' });
            return;
        }

        task.title = title.trim();
    }

    // se o cliente enviou "done", valida e atualiza somente o status
    if (done !== undefined) {
        if (typeof done !== "boolean") {
            res.status(400).json({ error: 'O campo "done" deve ser booleano (true ou false).' });
            return;
        }

        task.done = done
    }

    // devolve status 200 OK com a tarefa parcialmente atualizada
    res.status(200).json(task)
})

// DELETE /tasks/:id - remove a tarefa da lista e devolve 204 No Content (sem corpo)
tasksRouter.delete("/:id", (req, res) => {
    // lê o ID vindo do caminho da URL
    const {id} = req.params;
    // descobre a posição (indice) da tarefa no array (-1 se não existir)
    const index = tasks.findIndex((item) => item.id === id);

    // se não encontrou, devolve 404 Not Found
    if (index === -1) {
        res.status(404).json({error: "Tarefa não encontrada."});
        return;
    }

    // remove 1 elemento na posição encontrada
    tasks.splice(index, 1);

    // devolve status 204 No Content sem corpo JSON
    res.status(204).send()
})