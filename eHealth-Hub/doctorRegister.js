const supabaseUrl = "https://gqyhkccupbeudenvsdsf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxeWhrY2N1cGJldWRlbnZzZHNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MDgyMjgsImV4cCI6MjA5MTA4NDIyOH0.C6dtGH1277KKiMBpXtWSxRY9JQrfbbo7eYKIgomoap8";
const client = supabase.createClient(supabaseUrl, supabaseKey);


function doctorRegistration(){
  document.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();

      const practice_number = document.getElementById("practice_number").value;
      const practice_name = document.getElementById("practice_name").value;
      const discipline = document.getElementById("discipline").value;
      const name = document.getElementById("name").value;
      const surname = document.getElementById("surname").value;
      const phone = document.getElementById("phone").value;
      const id_number = document.getElementById("idNumber").value;
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      const operating_hours = document.querySelector('input[placeholder="Operating Hours"]').value;
      const qualifications = document.querySelector('input[placeholder="Qualifications"]').value;
      const address_line1 = document.querySelector('input[placeholder="Address Line 1"]').value;
      const address_line2 = document.querySelector('input[placeholder="Address Line 2"]').value;
      const address_line3 = document.querySelector('input[placeholder="Address Line 3"]').value;
      const postal_code = document.querySelector('input[placeholder="Postal Code"]').value;
      

    


      if (password !== confirmPassword) {
          alert("Passwords do not match");
          return;
      }

      const genderInput = document.querySelector('input[name="gender"]:checked');
      const gender = genderInput ? genderInput.value : null;

      
      const { data: authData, error: authError } = await client.auth.signUp({
          email: email,
          password: password
      });

      if (authError) {
          alert("Signup error: " + authError.message);
          return;
      }

      const user = authData.user;
        const profileImageFile = document.querySelector('input[type="file"]').files[0];
        let profile_image_url = null;
      if (profileImageFile) {
        const { data: uploadData, error: uploadError } = await client.storage
            .from('profile-images')
            .upload(`doctors/${user.id}_${profileImageFile.name}`, profileImageFile);

      if (uploadError) {
          alert("Image upload error: " + uploadError.message);
          return;
        }

      profile_image_url = client.storage
          .from('profile-images')
          .getPublicUrl(uploadData.path).data.publicUrl;
}

      
      const { data, error } = await client
          .from("doctors")
          .insert([
              {
                  id: user.id,
                  practice_number,
                  practice_name,
                  discipline,
                  name,
                  surname,
                  phone,
                  id_number,
                  email,
                  gender,
                  operating_hours,
                  qualifications,
                  profile_image_url: profile_image_url,
                  address_line1,
                  address_line2,
                  address_line3,
                  postal_code
              }
          ]);
        console.log("DB DATA:", data);
        console.log("DB ERROR:", error);    

      if (error) {
          alert("Database error: " + error.message);
          return;
      }

      alert("Registered successfully");

    
      window.location.href = "doctorLogin.html";
  });
}
doctorRegistration();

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