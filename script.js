/* =====================================
   TASKFLOW PRO
   CodeOrbit Tech Internship - Task 2
   ===================================== */

// DOM ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const clearCompleted = document.getElementById("clearCompleted");
const taskMessage = document.getElementById("taskMessage");
const taskCount = document.getElementById("taskCount");


// APPLICATION DATA

const STORAGE_KEY = "taskflow_pro_tasks";

let tasks = [];
let currentFilter = "all";


// LOAD SAVED TASKS

try {

    const savedTasks = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (Array.isArray(savedTasks)) {

        tasks = savedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );

    }

} catch (error) {

    console.error("Unable to load saved tasks:", error);

}


// GENERATE UNIQUE ID

function generateID() {

    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);

}


// SAVE TASKS

function saveTasks() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

    } catch (error) {

        alert("Unable to save tasks. Please check browser storage.");

        console.error(error);

    }

}


// UPDATE DASHBOARD

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

    taskCount.textContent =
        total + (total === 1 ? " task" : " tasks");

    if (total === 0) {

        taskMessage.textContent =
            "Your productivity journey starts here.";

    } else if (pending === 0) {

        taskMessage.textContent =
            "Amazing! All your tasks are completed. 🎉";

    } else {

        taskMessage.textContent =
            "Keep going! You're doing great. ✨";

    }

}


// ADD TASK

function addTask(text) {

    const newTask = {

        id: generateID(),

        text: text,

        completed: false

    };

    tasks.unshift(newTask);

    saveTasks();

    renderTasks();

}


// EDIT TASK

function editTask(id) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    const updatedText = prompt(
        "Edit your task:",
        task.text
    );

    if (updatedText === null) return;

    const newText = updatedText.trim();

    if (!newText) {

        alert("Task cannot be empty!");

        return;

    }

    task.text = newText.slice(0, 150);

    saveTasks();

    renderTasks();

}


// DELETE TASK

function deleteTask(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(
        task => task.id !== id
    );

    saveTasks();

    renderTasks();

}


// COMPLETE / UNCOMPLETE TASK

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            return {

                ...task,

                completed: !task.completed

            };

        }

        return task;

    });

    saveTasks();

    renderTasks();

}


// CREATE EMPTY MESSAGE

function showEmptyMessage() {

    const emptyMessage = document.createElement("li");

    emptyMessage.className = "empty-message";

    if (tasks.length === 0) {

        emptyMessage.textContent =
            "✨ No tasks yet. Add your first task!";

    } else {

        emptyMessage.textContent =
            "No tasks found in this category.";

    }

    taskList.appendChild(emptyMessage);

}


// RENDER TASKS

function renderTasks() {

    taskList.replaceChildren();

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    if (filteredTasks.length === 0) {

        showEmptyMessage();

    }


    filteredTasks.forEach(task => {

        // TASK ITEM

        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {

            li.classList.add("completed");

        }


        // CHECKBOX

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.className = "task-checkbox";

        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Mark task as completed"
        );

        checkbox.addEventListener("change", () => {

            toggleTask(task.id);

        });


        // TASK TEXT

        const text = document.createElement("span");

        text.className = "task-text";

        text.textContent = task.text;


        // ACTION CONTAINER

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.className = "edit-btn";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {

            editTask(task.id);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            deleteTask(task.id);

        });


        // APPEND ELEMENTS

        actions.append(editButton, deleteButton);

        li.append(checkbox, text, actions);

        taskList.appendChild(li);

    });


    updateStats();

}


// ADD TASK FORM

taskForm.addEventListener("submit", event => {

    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {

        alert("Please enter a task!");

        taskInput.focus();

        return;

    }

    addTask(text.slice(0, 150));

    taskInput.value = "";

    taskInput.focus();

});


// FILTER BUTTONS

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        renderTasks();

    });

});


// CLEAR COMPLETED TASKS

clearCompleted.addEventListener("click", () => {

    const completedExist = tasks.some(
        task => task.completed
    );

    if (!completedExist) {

        alert("No completed tasks to clear!");

        return;

    }

    const confirmation = confirm(
        "Are you sure you want to clear all completed tasks?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(
        task => !task.completed
    );

    saveTasks();

    renderTasks();

});


// INITIALIZE APPLICATION

renderTasks();

console.log("TaskFlow Pro initialized successfully!");
