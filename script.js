var form = document.getElementById("taskForm");
var input = document.getElementById("taskInput");
var cat = document.getElementById("catInput");
var list = document.getElementById("list");
var empty = document.getElementById("empty");
var themeBtn = document.getElementById("themeBtn");
var clearBtn = document.getElementById("clearBtn");

var filter = "all";

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "Light mode";
}

themeBtn.onclick = function() {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    themeBtn.textContent = "Light mode";
    localStorage.setItem("theme", "dark");
  } else {
    themeBtn.textContent = "Dark mode";
    localStorage.setItem("theme", "light");
  }
};

form.addEventListener("submit", function(e) {
  e.preventDefault();

  var text = input.value.trim();

  if (text === "") return;

  addTask(text, cat.value, false);

  input.value = "";
});

function saveTasks() {
  var tasks = [];

  var items = list.querySelectorAll("li");

  items.forEach(function(li) {
    tasks.push({
      text: li.querySelector(".title").textContent,
      category: li.querySelector(".cat").textContent,
      done: li.classList.contains("done")
    });
  });

  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  var tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  tasks.forEach(function(task) {
    addTask(task.text, task.category, task.done);
  });
}

function sortTasks() {
  var items = Array.from(list.querySelectorAll("li"));

  items.sort(function(a, b) {
    var aDone = a.classList.contains("done");
    var bDone = b.classList.contains("done");

    return aDone - bDone;
  });

  items.forEach(function(li) {
    list.appendChild(li);
  });
}

function addTask(text, category, done) {
  var li = document.createElement("li");

  if (done) li.classList.add("done");

  var catSpan = document.createElement("span");
  catSpan.className = "cat";
  catSpan.textContent = category;

  var title = document.createElement("span");
  title.className = "title";
  title.textContent = text;

  var actions = document.createElement("span");
  actions.className = "actions";
  actions.innerHTML =
    '<button class="done-btn">✓</button>' +
    '<button class="edit-btn">edit</button>' +
    '<button class="del-btn">x</button>';

  li.appendChild(catSpan);
  li.appendChild(title);
  li.appendChild(actions);

  list.appendChild(li);

  sortTasks();
  update();
  saveTasks();
}

list.addEventListener("click", function(e) {
  var li = e.target.closest("li");

  if (!li) return;

  if (e.target.classList.contains("done-btn")) {
    li.classList.toggle("done");

    sortTasks();
    saveTasks();
    update();
  }

  else if (e.target.classList.contains("del-btn")) {
    li.remove();

    saveTasks();
    update();
  }

  else if (e.target.classList.contains("edit-btn")) {
    editItem(li);
  }
});

function editItem(li) {
  var title = li.querySelector(".title");

  if (!title) return;

  var oldText = title.textContent;

  var box = document.createElement("input");
  box.className = "editbox";
  box.value = oldText;

  title.replaceWith(box);

  box.focus();

  function save() {
    var newSpan = document.createElement("span");

    newSpan.className = "title";
    newSpan.textContent = box.value.trim() || oldText;

    box.replaceWith(newSpan);

    saveTasks();
  }

  box.addEventListener("blur", save);

  box.addEventListener("keydown", function(ev) {
    if (ev.key === "Enter") {
      box.blur();
    }

    if (ev.key === "Escape") {
      box.value = oldText;
      box.blur();
    }
  });
}

var fbtns = document.querySelectorAll(".fbtn");

for (var i = 0; i < fbtns.length; i++) {
  fbtns[i].addEventListener("click", function() {
    for (var j = 0; j < fbtns.length; j++) {
      fbtns[j].classList.remove("active");
    }

    this.classList.add("active");

    filter = this.dataset.f;

    update();
  });
}

clearBtn.onclick = function() {
  var doneItems = list.querySelectorAll("li.done");

  doneItems.forEach(function(li) {
    li.remove();
  });

  saveTasks();
  update();
};

function update() {
  var items = list.querySelectorAll("li");

  items.forEach(function(li) {
    var isDone = li.classList.contains("done");

    if (filter === "all") {
      li.classList.remove("hide");
    }

    else if (filter === "active") {
      li.classList.toggle("hide", isDone);
    }

    else if (filter === "done") {
      li.classList.toggle("hide", !isDone);
    }
  });

  empty.style.display =
    list.querySelectorAll("li:not(.hide)").length === 0
      ? "block"
      : "none";
}

loadTasks();

if (list.children.length === 0) {
  addTask("Click edit to change me", "Personal", false);
}