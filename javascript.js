let habitTracker = JSON.parse(localStorage.getItem("habitTracker")) || [];
//let habitTracker = [];
let habitTrackerUP = JSON.parse(localStorage.getItem("habitTrackerUP")) || { theme: "light" };
let date = new Date();
//let date = new Date(2025, 7, 12);

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const todayYear = date.getFullYear();
const todayMonth = date.getMonth();
const todayDate = date.getDate();
let selectedYear = todayYear;
let selectedMonth = todayMonth;
let selectedDate = todayDate;
let calendarMonth = todayMonth;
let calendarYear = todayYear;
let animating = false;
const calendarContainer = document.getElementById("calendarContainer");
const habitCheckContainer = document.getElementById("habitCheckContainer");
const habitListContainer = document.getElementById('habitListContainer');
const habitLastDidList = document.getElementById("habitLastDidList");
const habitLastDidText = document.getElementById("habitLastDidText");
const days = document.querySelectorAll(".day");
const calendarTitle = document.getElementById("calendarTitle");

let currentMoveIndex = -1;


displayCalendar();
displayHabitChecklist();
displayHabitLastDid();
displayLegends();
addNewHabitMenu();

//theme toggler button
const themeTogglerBtn = document.querySelector("#themeTogglerContainer > div");
if (habitTrackerUP.theme === "dark") {
    document.body.classList.add("dark");
}

themeTogglerBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    habitTrackerUP.theme = document.body.classList.contains("dark") ? "dark" : "light";
    savetoLocalStorage();
});

// prev and next buttons
function animateOnce(el, className) {
    return new Promise(resolve => {
        el.classList.add(className);
        el.addEventListener("animationend", function() {
            el.classList.remove(className);
            resolve();
        },
        {once: true});
    });
}

async function navigateMonth(direction) {
    if (animating) return;
    animating = true;

    const exitClass = direction === 1 ? "exit-left" : "exit-right";
    const enterClass = direction === 1 ? "enter-right" : "enter-left";

    await Promise.all([
        animateOnce(calendarContainer, exitClass),
        animateOnce(habitCheckContainer, exitClass)
    ]);

    const targetDate = new Date(calendarYear, calendarMonth + direction, 1);
    calendarYear = targetDate.getFullYear();
    calendarMonth = targetDate.getMonth();
    selectedYear = calendarYear;
    selectedMonth = calendarMonth;
    selectedDate = 1; 

    displayCalendar();
    displayHabitChecklist();

    await Promise.all([
        animateOnce(calendarContainer, enterClass),
        animateOnce(habitCheckContainer, enterClass)
    ]);
    animating = false;
}

document.getElementById("prevMonth").addEventListener("click", () => navigateMonth(-1));
document.getElementById("nextMonth").addEventListener("click", () => navigateMonth(1));


//present button
document.getElementById("presentButton").addEventListener("click", async function() {

    if (animating) return;
    animating = true;

    await Promise.all([
        animateOnce(calendarContainer, "fade-out"),
        animateOnce(habitCheckContainer, "fade-out")
    ]);

    calendarYear = todayYear;
    calendarMonth = todayMonth;
    selectedYear = todayYear;
    selectedMonth = todayMonth;
    selectedDate = todayDate;
    displayCalendar();
    displayHabitChecklist();

    await Promise.all([
        animateOnce(calendarContainer, "fade-in"),
        animateOnce(habitCheckContainer, "fade-in")
    ]);
    animating = false;
});

//"selecting day on calendar"
document.getElementById("tracker").addEventListener("click", (e) => {
    const dayEl = e.target.closest(".day");
    if (!dayEl) return;
    const selectedDay = document.querySelector(".day.selected");
    if (selectedDay) {
        selectedDay.classList.remove("selected");
    };
    dayEl.classList.add("selected");
    selectedYear = Number(dayEl.dataset.year);
    selectedMonth = Number(dayEl.dataset.month);
    selectedDate = Number(dayEl.dataset.date);

    displayHabitChecklist(); 
});


//display the days on calendar
function displayCalendar() {
    
    calendarTitle.innerText = `${months[calendarMonth]} ${calendarYear}`;

    const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1).getDay();

    const startOffset = (firstDayOfMonth + 6) % 7;

    let nextMonthStarted = false;
    days.forEach((dayEl, index) => {
        const dateObj = new Date(calendarYear, calendarMonth, index - startOffset + 1);
        const d = dateObj.getDate();
        const m = dateObj.getMonth();
        const y = dateObj.getFullYear();

        dayEl.dataset.date = d;
        dayEl.dataset.month = m;
        dayEl.dataset.year = y;

        if (index <= 35 && m !== calendarMonth && d === 1) nextMonthStarted = true;
        dayEl.querySelector(".dayNumber").innerText = d;
        dayEl.classList.toggle("greyed-out-day", m !== calendarMonth);
        dayEl.classList.toggle("today", y === todayYear && m === todayMonth && d === todayDate);
        dayEl.classList.toggle("selected", y === selectedYear && m === selectedMonth && d === selectedDate);
        dayEl.classList.toggle("hidden", index >= 35 && nextMonthStarted === true);
        
        const ribbonContainer = dayEl.querySelector('.calendarHabitContainer');
        ribbonContainer.innerHTML = habitTracker
            .map(h => h.visible && habitDone(y, m, d, habitTracker.indexOf(h)) 
                ? `<div class="calendarHabitItem ${h.color}"></div>` 
                : `<div class="calendarHabitItem"></div>`)
            .join('');
    });

}

function habitDone(year, month, date, index) {
    const yearStr = year.toString();
    return (habitTracker[index]?.dates?.[yearStr] !== undefined &&
    habitTracker[index].dates[yearStr][month][date] === true);
}

//the habit checklist
function displayHabitChecklist() {
    document.getElementById("habitCheckDate").innerText = `${selectedDate} ${months[selectedMonth]} ${selectedYear}`;

    let habitChecklistContainer = document.getElementById('habitCheckList');
    habitChecklistContainer.innerHTML = "";
    habitTracker.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "habitCheckItem";

        const input = document.createElement("input");
        input.className = "habitCheckbox";
        input.type = "checkbox";
        input.id = `habitCheckbox-${index}`;
        if (habitDone(selectedYear, selectedMonth, selectedDate, index)) {
            input.checked = true;
        };
        input.addEventListener("change", () => {
            toggleHabit(selectedYear, selectedMonth, selectedDate, index);
        });

        const label = document.createElement("label");
        label.className = "habitCheckbox-label";
        label.setAttribute("for", `habitCheckbox-${index}`);
        label.textContent = "✔";

        div.appendChild(input);
        div.appendChild(label);
        div.append(` ${item.name}`);
        habitChecklistContainer.appendChild(div);
    });
}

function toggleHabit(year, month, date, index) {
    const yearStr = year.toString();
    
     if (habitTracker[index]?.dates?.[yearStr] !== undefined) {
        habitTracker[index].dates[yearStr][month][date] = !habitTracker[index].dates[yearStr][month][date];
    } else {
        habitTracker[index].dates[yearStr] = Array.from({ length: 12 }, () => Array(32).fill(false));
        habitTracker[index].dates[yearStr][month][date] = true;
    }
    savetoLocalStorage();
    displayCalendar();
    displayHabitLastDid();
}

//Habits' last time
function displayHabitLastDid() {
    habitLastDidList.innerHTML = "";
    //const select = document.createElement("select");
    habitTracker.forEach((habit, index) => {
        const lastTime = lastTimestamp(index);
        let lastTimeText = '';
        if (lastTime == 0) {
            lastTimeText = "Never done!";
        } else {
            const now = Date.now();
            const diffMs = now - lastTime;
            const diffDays = Math.floor(diffMs / 86400000);
            if (diffDays === 0) lastTimeText = "Today";
            else if (diffDays === 1) lastTimeText = "1 day ago";
            else lastTimeText = `${diffDays} days ago`;        
        };

        function lastTimestamp(index) {
            let result = 0;

            const habitDates = habitTracker[index].dates;
            //console.log(habitDates);
            const years = Object.keys(habitDates).sort().reverse();
            //console.log(years);
            outerLoop:
            for (const year of years) {
                if (habitDates[year]) {
                    for (let month = 11; month >= 0; month--) { 
                        if (!habitDates[year][month]) continue;
                        for (let day = 31; day >= 1; day--) {
                            if (habitDates[year][month][day] === true) {                    
                                const y = Number(year);
                                const date = new Date(y, month, day);
                                //console.log({ y, month, day });
                                result = date.getTime();
                                break outerLoop;
                            }
                        }
                    }
                }
            }
            return result;
        }
        const item = document.createElement("div");
        item.className = "lastdiditem";

        item.innerHTML = `
            <div class="leftborder ${habit.color}"></div>
            <div class="lastdidtext">${habit.name}: ${lastTimeText}</div>
        `;

        habitLastDidList.appendChild(item);
        });
    // habitTracker.forEach((habit,index) => {
    //     const label = document.createElement("label");

    //     const radio = document.createElement("input");
    //     radio.type = "radio";
    //     radio.name = "habitLastDid";   // same name = same radio group
    //     radio.value = index;

    //     radio.addEventListener("change", () => {
    //         const lastTime = lastTimestamp(index);
    //         if (lastTime == 0) {
    //             habitLastDidText.textContent = "Never done!";
    //         } else {
    //             const now = Date.now();
    //             const diffMs = now - lastTime;
    //             const diffDays = Math.floor(diffMs / 86400000);
    //             if (diffDays === 0) habitLastDidText.textContent = "Today";
    //             else if (diffDays === 1) habitLastDidText.textContent = "1 day ago";
    //             else habitLastDidText.textContent = `${diffDays} days ago`;        
    //         };

    //         function lastTimestamp(index) {
    //             let result = 0;

    //             const habitDates = habitTracker[index].dates;
    //             const years = Object.keys(habitDates).sort().reverse();

    //             outerLoop:
    //             for (const year of years) {
    //                 if (habitDates[year]) {
    //                     for (let month = 11; month >= 0; month--) { 
    //                         if (!habitDates[year][month]) continue;
    //                         for (let day = 31; day >= 1; day--) {
    //                             if (habitDates[year][month][day] === true) {                    
    //                                 const y = Number(year);
    //                                 const date = new Date(y, month, day);
    //                                 result = date.getTime();
    //                                 break outerLoop;
    //                             }
    //                         }
    //                     }
    //                 }
    //             }

    //             return result;
    //         }
    //     });

    //     label.appendChild(radio);
    //     label.append(habit.name);

    //     habitLastDidList.appendChild(label);
    // });

    // habitLastDidText.textContent = "";
}


//"clear" button
// document.getElementById("habitLastClear").addEventListener("click", function() {
//     const radios = document.querySelectorAll('input[name="habitLastDid"]');
//     radios.forEach(radio => {
//         radio.checked = false;
//     });
//     habitLastDidText.textContent = "";
// });

//legends, also the control board
function displayLegends() {
    
    habitListContainer.innerHTML = "";
    habitTracker.forEach((item, index) => {
        //li2 is the separator used for moving habits
        const li2 = document.createElement("li");
        li2.className = "legendSeparator";
        li2.dataset.id = `${index}`;

        const li = document.createElement("li");

        //span is the color block of the habit. click to change the habit's representative color
        const span = document.createElement("span");
        span.className = `habitLegend ${item.color}`;
        span.addEventListener("click", function() {
            
            const colorGrid = document.getElementById("newHabitColorGrid");
            const clone = colorGrid.cloneNode(true);
            clone.id = "";
            //console.log(clone);
            clone.querySelector(`.${item.color}`).classList.add("selected");

            clone.querySelectorAll(".habitColor").forEach(el => {
                el.addEventListener("click", e => {
                    item.color = e.currentTarget.id;
                    //console.log(e.currentTarget.id);
                    savetoLocalStorage();
                    displayCalendar();
                    displayLegends();
                    displayHabitLastDid();
                });
            });

            // put it inside a div.legendColorChange
            const wrapper = document.createElement("div");
            wrapper.classList.add("legendColorChange");
            wrapper.appendChild(clone);
            li.appendChild(wrapper);

            const closeWrapper = () => {
                wrapper.remove();
                document.removeEventListener("click", outsideClick);
                //span.removeEventListener("click", closeWrapper);
            };


            // close when clicking outside the wrapper
            const outsideClick = (e) => {
                if (!wrapper.contains(e.target)) {
                closeWrapper();
                }
            };

            //document.addEventListener("click", outsideClick);

            // use capture to catch clicks before they reach wrapper
            setTimeout(() => {
                document.addEventListener("click", outsideClick);
            }, 0);
        });
        
        //habit text
        const txtdiv = document.createElement("div");
        txtdiv.className = "legend-text";
        txtdiv.innerText = item.name;
        txtdiv.addEventListener("click", function() {
            const originalText = this.textContent.trim();
            const input = document.createElement("input");
            input.type = "text";
            input.value = originalText;
            input.className = "legend-edit";

            this.replaceWith(input);
            input.focus();
            input.select();
            
            function save() {
                const newText = input.value.trim();
                if (newText && newText !== originalText) {
                    item.name = newText;
                    savetoLocalStorage();
                }
                displayLegends();
                displayHabitChecklist();
                displayHabitLastDid();
            };

            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") {
                    input.value = "";
                    save();
                };
            });
            input.addEventListener("blur", save);
        });

        //legends tools
        const div = document.createElement("div");
        div.className = "legend-tool-container";

        const dltBtn = document.createElement("button");
        dltBtn.className = "legendDelete icon";
        dltBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#000">
            <path d="M312-144q-29.7 0-50.85-21.15Q240-186.3 240-216v-480h-48v-72h192v-48h192v48h192v72h-48v479.57Q720-186 698.85-165T648-144H312Zm336-552H312v480h336v-480ZM384-288h72v-336h-72v336Zm120 0h72v-336h-72v336ZM312-696v480-480Z"/>
        </svg>
        `;
        dltBtn.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this habit?")) {
                habitTracker.splice(index, 1);
                savetoLocalStorage();
                displayCalendar();
                displayLegends();
                displayHabitChecklist();
                displayHabitLastDid();
            };
            
        });

        const mvBtn = document.createElement("button");
        mvBtn.className = "legendMove icon";
        mvBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#000">
            <path d="M320-440v-287L217-624l-57-56 200-200 200 200-57 56-103-103v287h-80ZM600-80 400-280l57-56 103 103v-287h80v287l103-103 57 56L600-80Z"/>
        </svg>
        `;

        mvBtn.addEventListener("click", () => {
            const separators = document.querySelectorAll(".legendSeparator");
            if (txtdiv.classList.contains("active")) {
                currentMoveIndex = -1;
                quitMoving();
                return;
            }

            currentMoveIndex = index;
            //console.log(currentMoveIndex);
            const activeLegend = habitListContainer.querySelector(".legend-text.active");
            if (activeLegend) {
                activeLegend.classList.remove("active");
            };
            txtdiv.classList.add("active");
            
            separators.forEach((sep) => {
                sep.classList.add("active");
            });

            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape") {
                quitMoving();
                }
            });
            document.addEventListener("click", (e) => {
                const habitList = document.getElementById("habitList");
                if (!habitList.contains(e.target)) {
                    quitMoving();
                }
            });

            function quitMoving() {
                separators.forEach(sep => sep.classList.remove("active"));
                txtdiv.classList.remove("active");
            };
        });

        const vsblBtn = document.createElement("button");
        vsblBtn.className = "legendVisible icon";
        if (item.visible) {
            vsblBtn.classList.add("visible");
        };
        vsblBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#000">
            <path d="M480-312q70 0 119-49t49-119q0-70-49-119t-119-49q-70 0-119 49t-49 119q0 70 49 119t119 49Zm0-72q-40 0-68-28t-28-68q0-40 28-68t68-28q40 0 68 28t28 68q0 40-28 68t-68 28Zm0 192q-142.6 0-259.8-78.5Q103-349 48-480q55-131 172.2-209.5Q337.4-768 480-768q142.6 0 259.8 78.5Q857-611 912-480q-55 131-172.2 209.5Q622.6-192 480-192Zm0-288Zm0 216q112 0 207-58t146-158q-51-100-146-158t-207-58q-112 0-207 58T127-480q51 100 146 158t207 58Z"/>
        </svg>
        `;
        vsblBtn.addEventListener("click", () => {
            item.visible = !item.visible;
            savetoLocalStorage();
            displayCalendar();
            displayLegends();
        });

        div.appendChild(vsblBtn);
        div.appendChild(mvBtn);
        div.appendChild(dltBtn);
        
        habitListContainer.appendChild(li2);

        li.appendChild(span);
        li.appendChild(txtdiv);
        li.appendChild(div);
        habitListContainer.appendChild(li);
    });

    //the last separator
    const li2 = document.createElement("li");
    li2.className = "legendSeparator";
    li2.dataset.id = `${habitTracker.length}`;
    habitListContainer.appendChild(li2);
}

//logic for "move" buttons 
habitListContainer.addEventListener("click", function (e) {
    const sep = e.target.closest(".legendSeparator");

    if (sep && habitListContainer.contains(sep)) {
        let order = Number(sep.dataset.id);
        if (order > currentMoveIndex) order--;
        const [tmp] = habitTracker.splice(currentMoveIndex, 1);
        habitTracker.splice(order, 0, tmp);
        savetoLocalStorage();
        currentMoveIndex = -1;
        displayCalendar();
        displayHabitChecklist();
        displayLegends();
        displayHabitLastDid();
    }
});




//"toggle all" button
let visibleMaster = false;
const vsblAllBtn = document.getElementById("toggleVisibleAll");
vsblAllBtn.addEventListener("click", function() {
    habitTracker.forEach((item) => {
        item.visible = visibleMaster;
    });
    savetoLocalStorage();
    displayCalendar();
    displayLegends();
    visibleMaster = !visibleMaster;
});

//"create new habit" window
function addNewHabitMenu() {
    const addBtn = document.getElementById('addNewHabit');
    const container = document.getElementById('newHabitContainer');
    const cnclBtn = document.getElementById('cancelNewHabit');
    const cnfrmBtn = document.getElementById('confirmNewHabit');
    const squares = document.querySelectorAll('.habitColor');
    
    //"New habit..." button
    addBtn.addEventListener('click', function() {
        squares.forEach(s => s.classList.remove('selected'));
        container.classList.toggle('hidden');
    });

    //cancel button
    cnclBtn.addEventListener('click', function() {
        squares.forEach(s => s.classList.remove('selected'));
        container.classList.toggle('hidden');
    });

    //buttons for color choices
    squares.forEach(square => {
        square.addEventListener('click', function() {
            squares.forEach(s => s.classList.remove('selected'));
            this.classList.add('selected');
        });
    });

    //confirm button
    cnfrmBtn.addEventListener('click', function() {
        const habitNameInput = document.getElementById('newHabitName');
        const habitName = habitNameInput.value.trim();
        const habitColor = document.querySelector(".habitColor.selected");
        if (habitName !== "" && habitColor) {
            habitTracker.push(
                {
                name: habitName,
                color: habitColor.id,
                visible: true,
                dates: {}
                }
            );
            savetoLocalStorage();
            displayCalendar();
            displayLegends();
            displayHabitChecklist();
            displayHabitLastDid();
            habitNameInput.value = "";
            habitColor.classList.remove("selected");
            //console.log(habitColor);
        } else {
            console.log('no');
        };
    });
}


//export button
const exportBtn = document.getElementById("exportData");

exportBtn.addEventListener("click", () => {
    const habitTracker = JSON.parse(localStorage.getItem("habitTracker"));

    const dataStr = JSON.stringify(habitTracker, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "habitTracker.json";
    a.click();

    URL.revokeObjectURL(url);
});


// import button
const importBtn = document.getElementById("importData");
const importInput = document.getElementById("importInput");

importBtn.addEventListener("click", () => {
    importInput.click(); // open file picker
});

importInput.addEventListener("change", () => {
    const file = importInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
        const data = JSON.parse(reader.result);

        if (typeof data !== "object" || data === null) {
            throw new Error("Invalid data");
        }

        localStorage.setItem("habitTracker", JSON.stringify(data));

        habitTracker = data;

        displayCalendar();
        displayHabitChecklist();
        displayLegends();

        alert("Habit data imported successfully!");
        } catch (err) {
        alert("Invalid file. Please select a valid habitTracker.json");
        }
    };

    reader.readAsText(file);

    importInput.value = "";
});


function savetoLocalStorage() {
    localStorage.setItem("habitTracker", JSON.stringify(habitTracker));
    localStorage.setItem("habitTrackerUP", JSON.stringify(habitTrackerUP));
}