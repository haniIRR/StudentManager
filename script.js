var addStudent = document.getElementById("addStudent");
var studentsTable = document.getElementById("studentsTable");

var studentName = document.getElementById("studentName");
var studentAge = document.getElementById("studentAge");
var studentScore = document.getElementById("studentScore");

function OpenDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("school", 1);
    request.onupgradeneeded = function (e) {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("students")) {
        db.createObjectStore("students", {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    };

    request.onsuccess = function (e) {
      const db = e.target.result;
      resolve(db);
    };

    request.onerror = function (e) {
      reject(e.target.result);
    };
  });
}

let db;
window.addEventListener("load", function () {
  OpenDatabase().then((res) => {
    db = res;
    GetData();
  });
});

let editid;
addStudent.addEventListener("click", async function () {
  var student = {
    studentName: studentName.value,
    studentAge: Number(studentAge.value),
    studentScore: Number(studentScore.value),
  };

  try {
    if (editid != null) {
      student.id = editid;
      await Update(student);
    } else {
      await AddStudent(student);
      await GetData();
      console.log("Added");
    }

    studentName.value = "";
    studentAge.value = "";
    studentScore.value = "";
  } catch (err) {
    console.log(err);
  }
});
function AddStudent(student) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["students"], "readwrite");
    const store = transaction.objectStore("students");

    const request = store.add(student);

    request.onsuccess = function () {
      resolve();
    };

    request.onerror = function () {
      reject();
    };
  });
}

function GetData() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["students"], "readonly");

    const store = transaction.objectStore("students");

    const request = store.getAll();

    request.onsuccess = function () {
      studentsTable.innerHTML = "";

      const fragment = document.createDocumentFragment();

      request.result.forEach((student) => {
        const row = document.createElement("tr");

        row.innerHTML = `
                  <td>${student.id}</td>
                  <td>${student.studentName}</td>
                  <td>${student.studentAge}</td>
                  <td>${student.studentScore}</td>
                  <td>
                  <button onclick="HandleUpdate(${student.id})">update</button>
                  <button onclick="Delete(${student.id})">delete</button>
                  </td>
              `;

        fragment.append(row);
      });

      studentsTable.append(fragment);

      resolve(request.result);
    };

    request.onerror = function () {
      reject();
    };
  });
}

function Delete(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["students"], "readwrite");

    const store = transaction.objectStore("students");

    const request = store.delete(id);

    request.onsuccess = function () {
      console.log(request.result);
      resolve(request.result);
      GetData();
    };

    request.onerror = function () {
      reject();
    };
  });
}

function GetDataById(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["students"], "readonly");

    const store = transaction.objectStore("students");

    const request = store.get(id);

    request.onsuccess = function () {
      console.log(request.result);
      resolve(request.result);
    };

    request.onerror = function () {
      reject();
    };
  });
}

async function HandleUpdate(id) {
  var data = await GetDataById(id);

  studentAge.value = data.studentAge;
  studentName.value = data.studentName;
  studentScore.value = data.studentScore;

  addStudent.innerText = "update";
  editid = id;
}

function Update(obj) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["students"], "readwrite");
    const store = transaction.objectStore("students");

    const request = store.put(obj);

    request.onsuccess = function () {
      console.log(request.result);
      resolve(request.result);
      GetData();
    };

    request.onerror = function () {
      reject();
    };
  });
}
