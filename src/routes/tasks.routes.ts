import { Router } from "express";
import { TaskController } from "../controllers/task.controller.js";
import { validateBody } from "../middlewares/validate-body.js";
import { InMemoryTaskRepository } from "../repositories/in-memory-task.repository.js";
import { createTaskSchema, patchTaskSchema, updateTaskSchema } from "../schemas/task.schema.js";
import { TaskService } from "../services/task.service.js";


// co posição das dependências (DIP): Repository -> Service -> Controller
const taskRepository = new InMemoryTaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);


// cria o roteador apenas mapeando URL + validação Zod + método do Controller
export const tasksRouter = Router();

tasksRouter.get("/", taskController.list);
tasksRouter.get("/:id", taskController.getById);
tasksRouter.post("/", validateBody(createTaskSchema), taskController.create);
tasksRouter.put("/:id", validateBody(updateTaskSchema), taskController.replace);
tasksRouter.patch("/:id", validateBody(patchTaskSchema), taskController.patch);
tasksRouter.delete("/:id", taskController.remove);