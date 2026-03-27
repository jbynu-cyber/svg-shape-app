const svg = document.getElementById("canvas");

let state = "idle";
let shapes = [];
let selectedShape = null;
let idCounter = 0;

const commands = [
  { id: "createCmd", type: "create" },
  { id: "moveCmd", type: "move" },
  { id: "deleteCmd", type: "delete" },
  { id: "rectCmd", type: "rect" },
  { id: "circleCmd", type: "circle" }
];

// CLICK LISTENER
svg.addEventListener("mousedown", (e) => {
  dispatch(e.offsetX, e.offsetY);
});

// MAIN STATE MACHINE
function dispatch(x, y) {

  let cmd = getCommand(x, y);
  let shapeIndex = getShape(x, y);

  switch (state) {

    case "idle":

      if (cmd === "create") {
        showTypes(true);
        setMessage("Select shape type");
      }

      else if (cmd === "rect") {
        state = "creatingRect";
        setMessage("Click to place rectangle");
      }

      else if (cmd === "circle") {
        state = "creatingCircle";
        setMessage("Click to place circle");
      }

      else if (cmd === "move") {
        state = "selectMove";
        setMessage("Select shape to move");
      }

      else if (cmd === "delete") {
        state = "selectDelete";
        setMessage("Select shape to delete");
      }

      break;

    case "creatingRect":
      createRect(x, y);
      state = "idle";
      setMessage("Select a command");
      break;

    case "creatingCircle":
      createCircle(x, y);
      state = "idle";
      setMessage("Select a command");
      break;

    case "selectMove":

      // ignore clicks on menu
      if (cmd !== null) break;

      if (shapeIndex !== -1) {
        selectedShape = shapes[shapeIndex];
        blink(selectedShape);
        state = "placing";
        setMessage("Click where to move");
      }

      break;

    case "placing":
      moveShape(selectedShape, x, y);
      state = "idle";
      setMessage("Select a command");
      break;

    case "selectDelete":

      // ignore menu clicks
      if (cmd !== null) break;

      if (shapeIndex !== -1) {
        deleteShape(shapeIndex);
        state = "idle";
        setMessage("Shape deleted");
      }

      break;
  }
}

// DETECT COMMAND CLICK
function getCommand(x, y) {
  for (let c of commands) {
    let el = document.getElementById(c.id);
    let box = el.getBBox();

    if (
      x >= box.x &&
      x <= box.x + box.width &&
      y >= box.y &&
      y <= box.y + box.height
    ) {
      return c.type;
    }
  }
  return null;
}

// DETECT SHAPE CLICK
function getShape(x, y) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    let s = shapes[i];

    if (s.type === "rect") {
      if (
        x >= s.x &&
        x <= s.x + s.w &&
        y >= s.y &&
        y <= s.y + s.h
      ) {
        return i;
      }
    }

    if (s.type === "circle") {
      let dx = x - s.x;
      let dy = y - s.y;
      let dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= s.r) return i;
    }
  }
  return -1;
}

// CREATE RECTANGLE
function createRect(x, y) {
  let r = document.createElementNS("http://www.w3.org/2000/svg", "rect");

  r.setAttribute("x", x);
  r.setAttribute("y", y);
  r.setAttribute("width", 80);
  r.setAttribute("height", 50);
  r.setAttribute("fill", "red");

  svg.appendChild(r);

  shapes.push({
    id: "id" + idCounter++,
    type: "rect",
    x: x,
    y: y,
    w: 80,
    h: 50,
    fill: "red",
    element: r
  });
}

// CREATE CIRCLE
function createCircle(x, y) {
  let c = document.createElementNS("http://www.w3.org/2000/svg", "circle");

  c.setAttribute("cx", x);
  c.setAttribute("cy", y);
  c.setAttribute("r", 30);
  c.setAttribute("fill", "blue");

  svg.appendChild(c);

  shapes.push({
    id: "id" + idCounter++,
    type: "circle",
    x: x,
    y: y,
    r: 30,
    fill: "blue",
    element: c
  });
}

// MOVE SHAPE
function moveShape(s, x, y) {
  if (s.type === "rect") {
    s.x = x;
    s.y = y;
    s.element.setAttribute("x", x);
    s.element.setAttribute("y", y);
  } else {
    s.x = x;
    s.y = y;
    s.element.setAttribute("cx", x);
    s.element.setAttribute("cy", y);
  }
}

// DELETE SHAPE
function deleteShape(i) {
  svg.removeChild(shapes[i].element);
  shapes.splice(i, 1);
}

// SHOW/HIDE SHAPE TYPES
function showTypes(show) {
  document.getElementById("rectCmd")
    .setAttribute("visibility", show ? "visible" : "hidden");

  document.getElementById("circleCmd")
    .setAttribute("visibility", show ? "visible" : "hidden");
}

// UPDATE MESSAGE
function setMessage(msg) {
  document.getElementById("message").textContent = msg;
}

// BLINK EFFECT
function blink(shape) {
  let visible = true;

  let interval = setInterval(() => {
    shape.element.setAttribute("fill",
      visible ? "transparent" : shape.fill
    );
    visible = !visible;
  }, 300);

  setTimeout(() => clearInterval(interval), 1200);
}