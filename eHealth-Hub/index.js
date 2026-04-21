const supabaseUrl = "https://gqyhkccupbeudenvsdsf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxeWhrY2N1cGJldWRlbnZzZHNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MDgyMjgsImV4cCI6MjA5MTA4NDIyOH0.C6dtGH1277KKiMBpXtWSxRY9JQrfbbo7eYKIgomoap8";
const client = supabase.createClient(supabaseUrl, supabaseKey);

function logout(){
  document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await client.auth.signOut();

  if (error) {
    alert("Error logging out");
    return;
  }

    window.location.href = "patientsLogin.html";
  });
}
function doctorlogout(){
  document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await client.auth.signOut();

  if (error) {
    alert("Error logging out");
    return;
  }

    window.location.href = "doctorLogin.html";
  });
}

function forgotPassword() {
  document.getElementById("forgotForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: "http://127.0.0.1:5500/eHealth-Hub/reseting2.html"
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Password reset link sent! Check your email.");
  });
}

function resetPassword(){
  document.getElementById("resetForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const { error } = await client.auth.updateUser({
      password: newPassword
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Password updated successfully!");
    window.location.href = "patientsLogin.html";
  });
}
async function sendOTP() {
  const email = document.getElementById("email").value;
  const otpBox = document.querySelector(".otp-verify");

  if (!email) {
    alert("Enter your email first");
    return;
  }

  const { error } = await client.auth.signInWithOtp({
    email: email
  });

  if (error) {
    alert("Error: " + error.message);
  } else {
    alert("OTP sent to your email");
    otpBox.style.display = "flex";
  }
}


document.getElementById("otp-btn").addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const token = document.getElementById("otp_inp").value;

  const { error } = await client.auth.verifyOtp({
    email: email,
    token: token,
    type: "email"
  });

  if (error) {
    alert("Invalid OTP");
  } else {
    alert("OTP Verified");

    
    window.location.href = "home.html";
  }
});

  
async function updateDoctorLocation() {


  const locationInput = document.getElementById('location').value.trim();
  if (!locationInput) return;

  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationInput)}`);
  const data = await response.json();
  if (data.length === 0) {
    alert('Location not found.');
    return;
  }
  const { lat, lon } = data[0];
    const practice_number = document.getElementById("practice_number").value.trim();
  const { error } = await client
    .from('doctors')
    .update({ location: locationInput, lat: parseFloat(lat), lng: parseFloat(lon) })
    .eq('practice_number', practice_number);

  if (error) {
    console.error(error);
    alert('Error updating profile.');
  } else {
    alert('Profile updated successfully.');
  }
}



