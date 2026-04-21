const supabaseUrl = "https://gqyhkccupbeudenvsdsf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxeWhrY2N1cGJldWRlbnZzZHNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MDgyMjgsImV4cCI6MjA5MTA4NDIyOH0.C6dtGH1277KKiMBpXtWSxRY9JQrfbbo7eYKIgomoap8";
const client = supabase.createClient(supabaseUrl, supabaseKey);





function patientsRegister(){
  document.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const surname = document.getElementById("surname").value;
    const date_of_birth = document.getElementById("date_of_birth").value;
    const id_number = document.getElementById("id_number").value;
    const title = document.getElementById("title").value;
    const phone = document.getElementById("phone").value;
    const languege = document.getElementById("languege").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    const genderInput = document.querySelector('input[name="gender"]:checked');
    const gender = genderInput ? genderInput.value : null;

    // 🔥 Get logged-in doctor
    const { data: { user: doctor } } = await client.auth.getUser();

    if (!doctor) {
        alert("Doctor must be logged in");
        return;
    }

    // 🔥 Create patient AUTH account
    const { data: authData, error: authError } = await client.auth.signUp({
        email,
        password
    });

    if (authError) {
        alert(authError.message);
        return;
    }

    const patientUser = authData.user;

    // 🔥 Insert into patients table
    const { error: dbError } = await client
        .from("patients")
        .insert([
            {
                id: patientUser.id,        // 🔥 link to auth
                doctor_id: doctor ? doctor.id : null,     // 🔥 link to doctor
                name,
                surname,
                date_of_birth,
                id_number,
                title,
                phone,
                languege,
                email,
                gender
            }
        ]);

    if (dbError) {
        alert(dbError.message);
        return;
    }

    alert("Patient registered successfully");
      window.location.href = "patientsLogin.html";
});
}patientsRegister();




function patientsLogin() {
  const form = document.querySelector(".PatientForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const input = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!input || !password) {
      alert("Please fill in all fields");
      return;
    }

    let emailToUse = "";

    try {
      // 🔥 allow login with phone OR email
      if (input.includes("@")) {
        emailToUse = input;
      } else {
        const { data, error } = await client
          .from("patients")
          .select("email")
          .eq("phone", input)
          .maybeSingle();

        if (error || !data) {
          alert("User not found");
          return;
        }

        emailToUse = data.email;
      }

      const { error: loginError } = await client.auth.signInWithPassword({
        email: emailToUse,
        password: password
      });

      if (loginError) {
        alert("Incorrect password");
        return;
      }

      alert("Login successful!");
      window.location.href = "patient-dashboard.html";

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  });
}

patientsLogin();
