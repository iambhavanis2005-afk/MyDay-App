import { LocalNotifications } from '@capacitor/local-notifications'
// PERSONAL NAME: ask once on this device; no account/login required
const mydayUserNameKey = "myday_user_name"
function setupUserName() {
    let savedName = (localStorage.getItem(mydayUserNameKey) || "").trim()

    if (!savedName) {
        savedName = (prompt("Welcome to MyDay! What is your name?") || "").trim()
        if (savedName) localStorage.setItem(mydayUserNameKey, savedName)
    }
let welcomeHeading = document.getElementById("welcomeName")

if (welcomeHeading && savedName) {
    welcomeHeading.textContent = `Welcome, ${savedName}! 💜`
}
    const welcome = document.getElementById("welcomeName")
    const nameDisplay = document.getElementById("userNameDisplay")

    if (welcome) welcome.textContent = savedName ? `Welcome, ${savedName}! 💜` : "Welcome to MyDay! 💜"
    if (nameDisplay) nameDisplay.textContent = savedName ? `Hi, ${savedName} 🌷` : "Your little daily space 💜"
}

setupUserName()

let tasks = JSON.parse(localStorage.getItem("myday_tasks")) || []
let studies = JSON.parse(localStorage.getItem("myday_studies")) || []
let expenses = JSON.parse(localStorage.getItem("myday_expenses")) || []
let reminders = JSON.parse(localStorage.getItem("myday_reminders")) || []
let habits = JSON.parse(localStorage.getItem("myday_habits")) || []

function saveData() {
    localStorage.setItem("myday_tasks", JSON.stringify(tasks))
    localStorage.setItem("myday_studies", JSON.stringify(studies))
    localStorage.setItem("myday_expenses", JSON.stringify(expenses))
    localStorage.setItem("myday_reminders", JSON.stringify(reminders))
    localStorage.setItem("myday_habits", JSON.stringify(habits))

    updateDashboard()
}


function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden")
    })

    document.getElementById(sectionId).classList.remove("hidden")
}

// TO-DO LIST


function renderTasks() {
    let list = document.getElementById("taskList")
    list.innerHTML = ""

    tasks.forEach((task, index) => {
        let li = document.createElement("li")

        let checkbox = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.checked = typeof task === "string" ? false : task.completed

        let span = document.createElement("span")
        span.textContent = typeof task === "string" ? task : task.text

        checkbox.onchange = () => {
            if (typeof tasks[index] === "string") {
                tasks[index] = {
                    text: tasks[index],
                    completed: checkbox.checked
                }
            } else {
                tasks[index].completed = checkbox.checked
            }

            saveData()
            renderTasks()
        }

        let del = document.createElement("button")
        del.textContent = "Delete"

        del.onclick = () => {
            tasks.splice(index, 1)
            saveData()
            renderTasks()
        }

        li.appendChild(checkbox)
        li.appendChild(span)
        li.appendChild(del)

        list.appendChild(li)
    })
}


function addTask() {
    let input = document.getElementById("taskInput")

    if (input.value.trim() === "") return

    tasks.push({
        text: input.value.trim(),
        completed: false
    })

    saveData()
    renderTasks()

    input.value = ""
}


// STUDY PLANNER

function renderStudies() {
    let list = document.getElementById("studyList")
    list.innerHTML = ""

    studies.forEach((study, index) => {
        let li = document.createElement("li")

        let checkbox = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.checked = study.completed || false

        let span = document.createElement("span")
        span.textContent = study.subject + " - " + study.time

        checkbox.onchange = () => {
            study.completed = checkbox.checked
            saveData()
            renderStudies()
        }

        let del = document.createElement("button")
        del.textContent = "Delete"

        del.onclick = () => {
            studies.splice(index, 1)
            saveData()
            renderStudies()
        }

        li.appendChild(checkbox)
        li.appendChild(span)
        li.appendChild(del)

        list.appendChild(li)
    })
}

function addStudy() {
    let subject = document.getElementById("subjectInput")
    let time = document.getElementById("studyTime")

    if (subject.value.trim() === "") return

    studies.push({
        subject: subject.value.trim(),
        time: time.value || "Time not selected"
    })

    saveData()
    renderStudies()

    subject.value = ""
    time.value = ""
}

// EXPENSE TRACKER

function renderExpenses() {
    let list = document.getElementById("expenseList")
    list.innerHTML = ""

    let total = 0

    expenses.forEach((expense, index) => {
        total += expense.amount

        let li = document.createElement("li")
        li.textContent = expense.name + " - ₹" + expense.amount

        let del = document.createElement("button")
        del.textContent = "Delete"
        del.onclick = () => {
            expenses.splice(index, 1)
            saveData()
            renderExpenses()
        }

        li.appendChild(del)
        list.appendChild(li)
    })

    document.getElementById("totalExpense").textContent = total
}

function addExpense() {
    let name = document.getElementById("expenseName")
    let amount = document.getElementById("expenseAmount")

    if (
        name.value.trim() === "" ||
        amount.value === "" ||
        !Number.isFinite(Number(amount.value)) ||
        Number(amount.value) <= 0
    ) return

    expenses.push({
        name: name.value.trim(),
        amount: Number(amount.value)
    })

    saveData()
    renderExpenses()

    name.value = ""
    amount.value = ""
}

// REMINDERS


function renderReminders() {
    let list = document.getElementById("reminderList")
    list.innerHTML = ""

    reminders.forEach((reminder, index) => {
        let li = document.createElement("li")
        li.textContent = reminder.name + " - " +
            new Date(reminder.date).toLocaleString()

        let del = document.createElement("button")
        del.textContent = "Delete"

        del.onclick = async () => {
            try {
                if (reminder.notificationId && LocalNotifications) {
                    await LocalNotifications.cancel({
                        notifications: [{ id: reminder.notificationId }]
                    })
                }

                reminders.splice(index, 1)
                saveData()
                renderReminders()
            } catch (error) {
                console.error("Cancel error:", error)
                alert("Could not cancel notification.")
            }
        }

        li.appendChild(del)
        list.appendChild(li)
    })
}



async function addReminder() {
    const input = document.getElementById("reminderInput")
    const date = document.getElementById("reminderDate")

    if (!input.value.trim() || !date.value) {
        alert("Please enter a reminder name and date/time.")
        return
    }

    const reminderTime = new Date(date.value)

    if (!Number.isFinite(reminderTime.getTime()) || reminderTime <= new Date()) {
        alert("Please choose a future date and time.")
        return
    }

    try {
        const permission = await LocalNotifications.requestPermissions()

        if (permission.display !== "granted") {
            alert("Please allow notifications for MyDay.")
            return
        }

        const notificationId = Date.now() % 2147483647

        await LocalNotifications.schedule({
            notifications: [{
                title: "MyDay Reminder 💜",
                body: input.value.trim(),
                id: notificationId,
                schedule: {
                    at: reminderTime,
                    allowWhileIdle: true
                }
            }]
        })

        reminders.push({
            name: input.value.trim(),
            date: date.value,
            notificationId: notificationId
        })

        saveData()
        renderReminders()

        input.value = ""
        date.value = ""

        alert("Reminder and notification scheduled! 💜")

    } catch (error) {
        console.error("Reminder error:", error)
        alert("Could not schedule reminder. Please try again.")
    }
}

// HABIT TRACKER

function renderHabits() {
    let list = document.getElementById("habitList")
    list.innerHTML = ""

    habits.forEach((habit, index) => {
        let li = document.createElement("li")

        let check = document.createElement("input")
        check.type = "checkbox"
        check.checked = habit.completed

        check.onchange = () => {
            habits[index].completed = check.checked
            saveData()
        }

        li.appendChild(check)
        li.append(" " + habit.name)

        let del = document.createElement("button")
        del.textContent = "Delete"
        del.onclick = () => {
            habits.splice(index, 1)
            saveData()
            renderHabits()
        }

        li.appendChild(del)
        list.appendChild(li)
    })
}

function addHabit() {
    let input = document.getElementById("habitInput")

    if (input.value.trim() === "") return

    habits.push({
        name: input.value.trim(),
        completed: false
    })

    saveData()
    renderHabits()

    input.value = ""
}

// LOAD SAVED DATA WHEN APP OPENS

renderTasks()
renderStudies()
renderExpenses()
renderReminders()
renderHabits()

// MY DIARY - SAVE ENTRIES

let diaries = JSON.parse(localStorage.getItem("myday_diaries")) || []
document.getElementById("diaryPhoto").addEventListener("change", function() {
    const file = this.files[0]
    const preview = document.getElementById("diaryPhotoPreview")

    preview.innerHTML = ""

    if (file) {
        const img = document.createElement("img")
        img.src = URL.createObjectURL(file)
        img.style.width = "150px"
        img.style.marginTop = "10px"
        img.style.borderRadius = "12px"

        preview.appendChild(img)
    }
})
function saveDiaryData() {
    localStorage.setItem("myday_diaries", JSON.stringify(diaries))
}

function renderDiaries() {
    let container = document.getElementById("diaryEntries")
    let search = document.getElementById("diarySearch").value.toLowerCase()

    container.innerHTML = ""

    diaries.forEach((entry, index) => {

        let content = (entry.title + " " + entry.text + " " + entry.mood).toLowerCase()

        if (!content.includes(search)) return

        let card = document.createElement("div")
        card.style.background = "#fff0f5"
        card.style.padding = "18px"
        card.style.borderRadius = "12px"
        card.style.border = "1px dashed #d99ab5"

        let heading = document.createElement("h3")
        heading.textContent = "🌸 " + entry.title

        let date = document.createElement("p")
        date.textContent = "📅 " + entry.date

        let mood = document.createElement("p")
        mood.textContent = "Mood: " + entry.mood

        let text = document.createElement("p")
        text.textContent = entry.text
        text.style.whiteSpace = "pre-wrap"
        text.style.margin = "12px 0"
                if (entry.photo) {
            let photo = document.createElement("img")

            photo.src = entry.photo
            photo.style.width = "100%"
            photo.style.maxWidth = "300px"
            photo.style.borderRadius = "12px"
            photo.style.margin = "10px 0"

            card.appendChild(photo)
        }

        let edit = document.createElement("button")
        edit.textContent = "Edit ✏️"

        edit.onclick = function() {
            let newTitle = prompt("Edit your title", entry.title)
            if (newTitle === null) return

            let newText = prompt("Edit your diary", entry.text)
            if (newText === null) return

            if (!newTitle.trim() || !newText.trim()) return

            entry.title = newTitle.trim()
            entry.text = newText.trim()

            saveDiaryData()
            renderDiaries()
        }

        let del = document.createElement("button")
        del.textContent = "Delete 🗑️"
        del.style.marginLeft = "8px"

        del.onclick = function() {
            if (confirm("Delete this diary entry?")) {
                diaries.splice(index, 1)
                saveDiaryData()
                renderDiaries()
            }
        }

        card.appendChild(heading)
        card.appendChild(date)
        card.appendChild(mood)
        card.appendChild(text)
        card.appendChild(edit)
        card.appendChild(del)

        container.appendChild(card)
    })
}

function saveDiary() {
    let date = document.getElementById("diaryDate")
    let mood = document.getElementById("diaryMood")
    let title = document.getElementById("diaryTitle")
    let text = document.getElementById("diaryText")
    let photoInput = document.getElementById("diaryPhoto")

    if (!date.value || !title.value.trim() || !text.value.trim()) {
        alert("Please enter date, title and diary!")
        return
    }

    let photoFile = photoInput.files[0]

    if (photoFile) {
        let reader = new FileReader()

        reader.onload = function () {
            diaries.push({
                date: date.value,
                mood: mood.value,
                title: title.value.trim(),
                text: text.value.trim(),
                photo: reader.result
            })

            saveDiaryData()
            renderDiaries()

            title.value = ""
            text.value = ""
            photoInput.value = ""
            document.getElementById("diaryPhotoPreview").innerHTML = ""
        }

        reader.readAsDataURL(photoFile)

    } else {
        diaries.push({
            date: date.value,
            mood: mood.value,
            title: title.value.trim(),
            text: text.value.trim(),
            photo: ""
        })

        saveDiaryData()
        renderDiaries()

        title.value = ""
        text.value = ""
    }
}

renderDiaries()

function updateDashboard() {
    const today = new Date()
    document.getElementById("expenseCount").textContent = expenses.length

const totalSpent = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

document.getElementById("expenseAmountTotal").textContent = "₹" + totalSpent

    document.getElementById("todayDate").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        })

    document.getElementById("totalTasks").textContent = tasks.length
    document.getElementById("totalStudies").textContent = studies.length
    document.getElementById("totalReminders").textContent = reminders.length
    document.getElementById("totalHabits").textContent = habits.length
    const completedTasks = tasks.filter(task => task.completed).length

const total = tasks.length

const progress = total === 0
    ? 0
    : Math.round((completedTasks / total) * 100)

document.getElementById("progressText").textContent =
    progress + "% Completed"

document.getElementById("progressBar").style.width =
    progress + "%"
}
// CALENDAR DATE SAVE


 // CALENDAR DATE SAVE AND PLANS

const calendarDate = document.getElementById("calendarDate")
const calendarMessage = document.getElementById("calendarMessage")
const calendarPlanBox = document.getElementById("calendarPlanBox")
const calendarPlanInput = document.getElementById("calendarPlanInput")
const selectedPlanDate = document.getElementById("selectedPlanDate")
const savedCalendarPlan = document.getElementById("savedCalendarPlan")

let calendarPlans = JSON.parse(localStorage.getItem("myday_calendarPlans")) || []

// Save selected date
calendarDate.value = localStorage.getItem("myday_calendarDate") || ""

// When date is selected
calendarDate.addEventListener("change", function() {
    localStorage.setItem("myday_calendarDate", calendarDate.value)

    if (calendarDate.value) {
        openCalendarPlan()
    }

    renderCalendarPlan()
})

// Open plan textbox automatically
function openCalendarPlan() {
    if (!calendarDate.value) {
        alert("Please select a date first!")
        return
    }

    selectedPlanDate.textContent = "Plan for " + calendarDate.value

    let existing = calendarPlans.find(
        plan => plan.date === calendarDate.value
    )

    calendarPlanInput.value = existing ? existing.text : ""

    calendarPlanBox.classList.remove("hidden")
}

// Save plan
function saveCalendarPlan() {
    if (!calendarDate.value) {
        alert("Please select a date first!")
        return
    }

    let planText = calendarPlanInput.value.trim()

    if (!planText) {
        alert("Please enter your plan!")
        return
    }

    let existingIndex = calendarPlans.findIndex(
        plan => plan.date === calendarDate.value
    )

    if (existingIndex !== -1) {
        calendarPlans[existingIndex].text = planText
    } else {
        calendarPlans.push({
            date: calendarDate.value,
            text: planText
        })
    }

    localStorage.setItem(
        "myday_calendarPlans",
        JSON.stringify(calendarPlans)
    )

    calendarPlanBox.classList.add("hidden")

    renderCalendarPlan()
}

function deleteCalendarPlan() {
    if (!calendarDate.value) {
        alert("Please select a date first!")
        return
    }

    let existingIndex = calendarPlans.findIndex(
        plan => plan.date === calendarDate.value
    )

    if (existingIndex === -1) {
        alert("No plan found for this date!")
        return
    }

    calendarPlans.splice(existingIndex, 1)

    localStorage.setItem(
        "myday_calendarPlans",
        JSON.stringify(calendarPlans)
    )

    calendarPlanInput.value = ""
    calendarPlanBox.classList.add("hidden")

    renderCalendarPlan()

    alert("Plan deleted successfully!")
}

// Display saved plan
function renderCalendarPlan() {
    if (!calendarDate.value) {
        calendarMessage.textContent = "Select a date to plan your day."
        savedCalendarPlan.innerHTML = ""
        return
    }

    let existing = calendarPlans.find(
        plan => plan.date === calendarDate.value
    )

    calendarMessage.textContent = "Select a date to plan your day."

    savedCalendarPlan.innerHTML = ""

    if (existing) {
        let p = document.createElement("p")
        p.textContent = existing.text
        savedCalendarPlan.appendChild(p)
    }
}

renderCalendarPlan()
renderDiaries()
updateDashboard()
// DARK AND LIGHT MODE

function applyTheme() {
    let theme = localStorage.getItem("myday_theme") || "light"

    document.documentElement.setAttribute("data-theme", theme)

    let button = document.getElementById("themeButton")

    if (button) {
        button.textContent = theme === "dark"
            ? "☀️ Light Mode"
            : "🌙 Dark Mode"
    }
}

function toggleTheme() {
    let currentTheme = localStorage.getItem("myday_theme") || "light"

    let newTheme = currentTheme === "light" ? "dark" : "light"

    localStorage.setItem("myday_theme", newTheme)

    applyTheme()
}
applyTheme()
window.showSection = showSection
window.addTask = addTask
window.addStudy = addStudy
window.addExpense = addExpense
window.addReminder = addReminder
window.toggleTheme = toggleTheme
window.addHabit = addHabit
window.saveDiaryData = saveDiaryData
window.renderCalendarPlan = renderCalendarPlan