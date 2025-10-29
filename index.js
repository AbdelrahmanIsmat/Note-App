import {
  titleElement,
  AuthorElement,
  YournoteElement,
  pinnedElement,
  date,
  ArchiveElement,
  noteDetails,
  notesList,
  addNoteItem,
  AddNote,
  burgerBtn,
  getpostDelete,
  closeBtn,
  menu,
  app,
  searchToggle,
  SearchInput,
  AddNoteButtonElement,
  AddNoteForm,
} from "./scripts/elements.js";
let currentNoteIndex = null;
/////////////////////////////////////
// Sidebar Menu
/////////////////////////////////////
burgerBtn.addEventListener("click", () => {
  menu.classList.add("is-open");
  app.classList.add("menu-open");
});
closeBtn.addEventListener("click", () => {
  menu.classList.remove("is-open");
  app.classList.remove("menu-open");
});
window.addEventListener("click", (e) => {
  if (!menu.contains(e.target) && !burgerBtn.contains(e.target)) {
    menu.classList.remove("is-open");
    app.classList.remove("menu-open");
  }
});
/////////////////////////////////////
// Page Navigation (Add / Archive)
/////////////////////////////////////
document.body.addEventListener("click", (e) => {
  if (e.target.closest(".Post__addPostButton")) {
    noteDetails.classList.add("hidden");
    noteDetails.innerHTML = "";
    ArchiveElement.classList.add("hidden");
    AddNote.classList.remove("hidden");
    AddNote.style.display = "block";
    notesList.classList.add("Menu--isSelected");
    addNoteItem.classList.remove("Menu--isSelected");
  }
});
notesList.addEventListener("click", () => {
  notesList.classList.add("Menu--isSelected");
  addNoteItem.classList.remove("Menu--isSelected");
  AddNote.classList.add("hidden");
  AddNote.style.display = "none";
  ArchiveElement.classList.remove("hidden");
  noteDetails.classList.add("hidden");
});
addNoteItem.addEventListener("click", () => {
  notesList.classList.remove("Menu--isSelected");
  addNoteItem.classList.add("Menu--isSelected");
  noteDetails.classList.add("hidden");
  ArchiveElement.classList.add("hidden");
  AddNote.classList.remove("hidden");
  AddNote.style.display = "block";
});
/////////////////////////////////////
// Search in Notes
/////////////////////////////////////
searchToggle.addEventListener("change", function () {
  const header = document.querySelector(".Header");
  if (this.checked) header.classList.add("Header--search-active");
  else header.classList.remove("Header--search-active");
});
SearchInput.addEventListener("input", () => {
  const filter = SearchInput.value.toLowerCase();
  const notes = fetchData("notes") || [];
  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(filter) ||
      n.Yournote.toLowerCase().includes(filter)
  );
  const pinnedContainer = document.querySelector(".Archive__content");
  const normalContainer = document.querySelector(".note");
  pinnedContainer.innerHTML = "";
  normalContainer.innerHTML = "";

  if (filteredNotes.length === 0) {
    normalContainer.innerHTML = `<div class='emptyImg'><img src='./images/sticky-note.png' alt='Empty Img' /><p>No matching notes found 🔍</p></div>`;
    return;
  }

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const normalNotes = filteredNotes.filter((n) => !n.isPinned);

  const createNoteHTML = (note, index) => `  
    <article class="Post" data-index="${index}">  
      <h3 class="Post__title">${note.title}</h3>  
      <p class="Post__content">${note.Yournote.substring(0, 100)}...</p>  
      <div class="Post__info">  
        <span class="Post__date">${note.date}</span>  
        <button class="Post__delete">Delete</button>  
      </div>  
    </article>`;

  if (pinnedNotes.length > 0) {
    let pinnedHTML = `<h2 class="Archive__title">PINNED</h2>`;
    pinnedNotes.forEach((note) => {
      pinnedHTML += createNoteHTML(note, notes.indexOf(note));
    });
    pinnedContainer.innerHTML = pinnedHTML;
  }

  if (normalNotes.length > 0) {
    let normalHTML = `<h2 class="note__title">Notes</h2>`;
    normalNotes.forEach((note) => {
      normalHTML += createNoteHTML(note, notes.indexOf(note));
    });
    normalContainer.innerHTML = normalHTML;
  }

  initNoteListeners();
  initNoteClickListeners();
});
/////////////////////////////////////
// LocalStorage Handling
/////////////////////////////////////
const saveToDB = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const fetchData = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : false;
};
/////////////////////////////////////
// Add New Note
/////////////////////////////////////
const addNote = (e) => {
  e.preventDefault();
  const titleValue = titleElement.value;
  const AuthorValue = AuthorElement.value;
  const YournoteValue = YournoteElement.value;
  const isPinned = pinnedElement.checked;
  if (!titleValue || !AuthorValue || !YournoteValue) return;
  const note = {
    title: titleValue,
    Author: AuthorValue,
    Yournote: YournoteValue,
    date: date,
    isPinned: isPinned,
  };
  const notes = fetchData("notes") || [];
  notes.push(note);
  saveToDB("notes", notes);
  renderNotes();
  AddNoteForm.reset();
};
AddNoteButtonElement.addEventListener("click", addNote);
/////////////////////////////////////
// Delete Note
/////////////////////////////////////
const deleteNote = (e) => {
  const notes = fetchData("notes");
  const index = parseInt(e.target.closest(".Post").dataset.index);
  if (!confirm("Are you sure you want to delete this note?")) return;
  notes.splice(index, 1);
  saveToDB("notes", notes);
  renderNotes();
  if (currentNoteIndex === index) {
    noteDetails.classList.add("hidden");
    currentNoteIndex = null;
  }
};
const initNoteListeners = () => {
  getpostDelete().forEach((btn) => btn.replaceWith(btn.cloneNode(true)));
  getpostDelete().forEach((btn) => btn.addEventListener("click", deleteNote));
};
/////////////////////////////////////
// Display Note Details
/////////////////////////////////////
const initNoteClickListeners = () => {
  const notes = fetchData("notes") || [];
  document.querySelectorAll(".Post").forEach((postEl) => {
    postEl.addEventListener("click", (e) => {
      if (e.target.classList.contains("Post__delete")) return;
      const index = parseInt(postEl.dataset.index);
      showNoteDetails(notes[index], index);
    });
  });
};
const showNoteDetails = (note, index) => {
  currentNoteIndex = index;
  ArchiveElement.classList.add("hidden");
  AddNote.classList.add("hidden");
  noteDetails.classList.remove("hidden");
  noteDetails.innerHTML = `  
    <div class="Post__addPost">  
      <article class="Post">  
        <h3 class="Post__title">${note.title}</h3>  
        <div class="Post-meta">  
          <span class="Post__meta-date">${note.date}</span>  
          <span class="Post__meta-separator">/</span>  
          <span class="Post__meta-author">${note.Author}</span>  
        </div>  
        <p class="Post__content">${note.Yournote}</p>  
      </article>  
      <button class="Post__addPostButton">  
        <img class="Post__addPostButton-img" src="./images/Vector.svg" alt="Back" />  
      </button>  
    </div>`;
};
/////////////////////////////////////
// Render Notes on Startup
/////////////////////////////////////
const renderNotes = () => {
  const notes = fetchData("notes") || [];
  const pinnedContainer = document.querySelector(".Archive__content");
  const normalContainer = document.querySelector(".note");

  pinnedContainer.innerHTML = "";
  normalContainer.innerHTML = "";

  if (notes.length === 0) {
    normalContainer.innerHTML = `<div class='emptyImg'><img src='./images/sticky-note.png' alt='Empty Img' /></div>`;
    return;
  }

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const normalNotes = notes.filter((n) => !n.isPinned);

  const createNoteHTML = (note, index) => `  
    <article class="Post" data-index="${index}">  
      <h3 class="Post__title">${note.title}</h3>  
      <p class="Post__content">${note.Yournote.substring(0, 100)}...</p>  
      <div class="Post__info">  
        <span class="Post__date">${note.date}</span>  
        <button class="Post__delete">Delete</button>  
      </div>  
    </article>`;

  if (pinnedNotes.length > 0) {
    let pinnedHTML = `<h2 class="Archive__title">PINNED</h2>`;
    pinnedNotes.forEach((note) => {
      pinnedHTML += createNoteHTML(note, notes.indexOf(note));
    });
    pinnedContainer.innerHTML = pinnedHTML;
  }

  if (normalNotes.length > 0) {
    let normalHTML = `<h2 class="note__title">Notes</h2>`;
    normalNotes.forEach((note) => {
      normalHTML += createNoteHTML(note, notes.indexOf(note));
    });
    normalContainer.innerHTML = normalHTML;
  }
  initNoteListeners();
  initNoteClickListeners();
};
const initDataOnStartup = () => {
  renderNotes();
  initNoteClickListeners();
};
initDataOnStartup();
