const supabaseUrl = "https://gqyhkccupbeudenvsdsf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxeWhrY2N1cGJldWRlbnZzZHNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MDgyMjgsImV4cCI6MjA5MTA4NDIyOH0.C6dtGH1277KKiMBpXtWSxRY9JQrfbbo7eYKIgomoap8";
const client = supabase.createClient(supabaseUrl, supabaseKey);

document.addEventListener("DOMContentLoaded", () => {
    async function loadDoctorProfile() {
        const { data: { user }, error: userError } = await client.auth.getUser();

        const { data, error } = await client
            .from("doctors")
            .select("*")
            .eq("id", user.id)
            .single();

        if (error||!data) {
            console.log("Error fetching doctor:", error.message);
            return;
        }

        // Full name
        document.getElementById("doctorName").textContent =
            "Dr. " + data.name + " " + data.surname;
        document.querySelector(".doctorName").textContent =
            "Dr. " + data.name + " " + data.surname;    

        // Discipline
        document.getElementById("doctorDiscipline").textContent =
            data.discipline || "General Practitioner";

        // Profile image
        if (data.profile_image_url) {
            document.getElementById("profileImg").src =
                data.profile_image_url;
        }
        loadDashboardData(user.id);
        loadAppointments(user.id);
        loadTotalPatients(user.id);
    }
    loadDoctorProfile();

});


function doctorLogin() {
  const form = document.querySelector(".PatientForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const practice_number = document.getElementById("practice_number").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!practice_number || !password) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const { data, error } = await client
        .from("doctors")
        .select("email")
        .or(`practice_number.eq.${practice_number},email.eq.${practice_number}`)
        .single();

      if (error || !data) {
        alert("Practice number not found");
        return;
      }

      const email = data.email;

      const { error: loginError } = await client.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (loginError) {
        alert("Incorrect password");
        return;
      }

      alert("Login successful!");
      window.location.href = "Doctors-Dashboard.html";
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  });
}

async function loadDashboardData(userId) {
    // Today's date
    const today = new Date().toISOString().split("T")[0];

    // ✅ Get today's appointments
    const { data: appointments } = await client
        .from("appointments")
        .select("*")
        .eq("doctor_id", userId)
        .eq("date", today);

    document.getElementById("todayAppointments").textContent =
        appointments ? appointments.length : 0;

    // ✅ Get total patients
    const { count, error } = await client
        .from("patients")
        .select("*", { count: "exact", head: true })
        .eq("doctor_id", userId);

    if (error) {
        console.log("Count error:", error.message);
    }

    document.getElementById("totalPatients").textContent = count ?? 0;

    // ✅ Get pending messages
    const { data: messages } = await client
        .from("messages")
        .select("*")
        .eq("doctor_id", userId)
        .eq("status", "pending");

    document.getElementById("pendingMessages").textContent =
        messages ? messages.length : 0;
}


async function loadAppointments(userId) {
    const { data, error } = await client
        .from("appointments")
        .select("*")
        .eq("doctor_id", userId)
        .order("date", { ascending: true });

    if (error) {
        console.log(error);
        return;
    }

    const table = document.getElementById("appointmentsTable");
    table.innerHTML = "";

    data.forEach(app => {
        const row = `
            <tr>
                <td style="padding:10px;">${app.time}</td>
                <td style="padding:10px;">${app.patient_name}</td>
                <td style="padding:10px;">${app.reason}</td>
                <td style="padding:10px; color: ${
                    app.status === "confirmed" ? "#28a745" : "#ffc107"
                };">
                    ${app.status}
                </td>
            </tr>
        `;
        table.innerHTML += row;
    });
}
async function loadTotalPatients(userId) {
    const { data, error } = await client
        .from("patients")
        .select("id")   // only need id for count
        .eq("doctor_id", userId);

    if (error) {
        console.log("Error loading patients:", error.message);
        return;
    }

    document.getElementById("totalPatients").textContent =
        data.length;
}

