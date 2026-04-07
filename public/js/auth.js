
async function register() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    alert("Please fill all the details!");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    alert(data.message);
    
    if (data.message === "Registered Successfully") {
      window.location.href = "login.html"; 
    }
  } catch (error) {
    console.error("Registration Error:", error);
    alert("Server is not running. Please check your terminal.");
  }
}

// 2. LOGIN FUNCTION
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter email and password!");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    alert(data.message);
    
    if (data.message === "Login Success") {
     
      localStorage.setItem("userRole", data.role);
      localStorage.setItem("userName", data.name);
      
      
      localStorage.setItem("userId", data.id || data._id); 
      
      window.location.href = "index.html"; 
    }
  } catch (error) {
    console.error("Login Error:", error);
    alert("Server is not running. Please check your terminal.");
  }
}

// LOGOUT FUNCTION
function logout() {
  localStorage.removeItem("userRole");
  localStorage.removeItem("userName");
  
  
  localStorage.removeItem("userId"); 
  
  alert("Logged out successfully");
  window.location.href = "login.html";
}

//  GOOGLE LOGIN FUNCTION
async function handleGoogleResponse(response) {
  try {
    const res = await fetch("http://localhost:5000/api/google-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: response.credential })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("userName", data.user.name);
      localStorage.setItem("userRole", data.user.role);
      
      
      localStorage.setItem("userId", data.user._id || data.user.id); 
      
      alert("Welcome to TechTales, " + data.user.name + "!");
      window.location.href = "index.html"; 
    } else {
      alert("Login failed: " + data.error);
    }
  } catch (error) {
    console.error("Error:", error);
    alert("Server error during Google Login. Check backend console.");
  }
}