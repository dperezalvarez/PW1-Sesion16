const API_URL = "http://localhost:3000/api";
let currentUser = null;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then(() => console.log('Service Worker registrado con éxito'))
      .catch(err => console.error('Error al registrar Service Worker:', err));
  });
}

// ----------------- LOGIN -----------------
document.getElementById("loginBtn").addEventListener("click", async () => {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  if (!res.ok) {
    alert("Login incorrecto");
    return;
  }

  const data = await res.json();
  currentUser = { username, password, role: data.role };

  alert(`Bienvenido ${data.username} (${data.role})`);

  document.getElementById("loginForm").style.display = "none";
  document.getElementById("productosSection").style.display = "block";

  loadProductos();
});

// ----------------- REGISTRO -----------------
document.getElementById("registerBtn").addEventListener("click", async () => {
  const username = document.getElementById("regUsername").value;
  const password = document.getElementById("regPassword").value;

  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  if (!res.ok) {
    const error = await res.json();
    alert("Error en registro: " + error.message);
    return;
  }

  alert("Usuario registrado con éxito. Ahora puedes hacer login.");
  document.getElementById("registerForm").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
});

// ----------------- PRODUCTOS -----------------
document.getElementById("addProductoBtn").addEventListener("click", async () => {
  const nombre = document.getElementById("prodNombre").value;
  const precio = document.getElementById("prodPrecio").value;

  const res = await fetch(`${API_URL}/productos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      username: currentUser.username,
      password: currentUser.password
    },
    body: JSON.stringify({ nombre, precio })
  });

  if (!res.ok) {
    alert("Error al añadir producto");
    return;
  }

  document.getElementById("prodNombre").value = "";
  document.getElementById("prodPrecio").value = "";
  loadProductos();
});

async function loadProductos() {
  const res = await fetch(`${API_URL}/productos`, {
    headers: {
      username: currentUser.username,
      password: currentUser.password
    }
  });

  if (!res.ok) {
    alert("No autorizado");
    return;
  }

  const productos = await res.json();
  const list = document.getElementById("productosList");
  list.innerHTML = "";
  productos.forEach(p => {
    const li = document.createElement("li");
    li.textContent = `${p.nombre} - ${p.precio}`;

    if (currentUser.role === "admin") {
      // Botón borrar
      const delBtn = document.createElement("button");
      delBtn.textContent = "Borrar";
      delBtn.onclick = async () => {
        await fetch(`${API_URL}/productos/${p._id}`, {
          method: "DELETE",
          headers: {
            username: currentUser.username,
            password: currentUser.password
          }
        });
        loadProductos();
      };

      // Botón editar
      const editBtn = document.createElement("button");
      editBtn.textContent = "Editar";
      editBtn.onclick = () => {
        const nuevoNombre = prompt("Nuevo nombre:", p.nombre);
        const nuevoPrecio = prompt("Nuevo precio:", p.precio);
        if (nuevoNombre && nuevoPrecio) {
          fetch(`${API_URL}/productos/${p._id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              username: currentUser.username,
              password: currentUser.password
            },
            body: JSON.stringify({ nombre: nuevoNombre, precio: nuevoPrecio })
          }).then(() => loadProductos());
        }
      };

      li.appendChild(editBtn);
      li.appendChild(delBtn);
    }

    list.appendChild(li);
  });

  // Mostrar acciones admin
  if (currentUser.role === "admin") {
    document.getElementById("adminActions").style.display = "block";
  }
}

// ----------------- CAMBIO DE FORMULARIOS -----------------
document.getElementById("showRegisterLink").addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("loginForm").style.display = "none";
  document.getElementById("registerForm").style.display = "block";
});

document.getElementById("showLoginLink").addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("registerForm").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
});
