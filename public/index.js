//done with the footer
const footer=document.querySelector('footer');
const date=new Date().getFullYear();
footer.innerHTML=`&copy; ${date} CyberFreeWifi. All rights reserved.`
// made cards selectable
const plans=document.querySelectorAll(".package");
plans.forEach(pkg=>{
    pkg.addEventListener('click',(event)=>{
        plans.forEach(pkd=>{pkd.classList.remove('active');})
        pkg.classList.add('active');
    })
});
// get No
const form = document.getElementById('wifi');
if(form){
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const phone = document.getElementById('phone').value.trim();
        const active = document.querySelector('.package.active');
        
        if (!active) {
            alert('Please select a package first!');
            return;
        }
    
    
        const planName = active.querySelector('h4').textContent.trim();
        const planPrice = active.querySelector('p').textContent.trim();
        console.log(`Sending to Server: ${planName} && Price: ${planPrice}`);
        
        const payButton = document.getElementById('paybutton');
        const originalText = payButton.textContent;
        
        payButton.disabled = true;
        payButton.textContent = "Sending STK Push...";
    
        try {
            const clientMac =window.clientMac||"UNKOWN"
            console.log();
            
            const response = await fetch('/pay', {
                method: "POST",
                mode: 'cors',
                headers: {
                    'Content-Type': "application/json"
                },
                body: JSON.stringify({ "phone": phone, "planName": planName,macAddress: clientMac, "planPrice": planPrice })
            });
    
            const result = await response.json();
            console.log(result);
    
            if (!result.success || !result.checkoutRequestId) {
                throw new Error(result.error || "Failed to initiate payment");
            }
            payButton.textContent = "Check your phone for PIN prompt...";
            if (result.success && result.checkoutRequestId) {
              alert("STK push sent! Please enter your M-Pesa PIN on your phone.");
             const checkoutId = result.checkoutRequestId;

    // Start polling the server every 3 seconds to check if payment cleared
         const pollInterval = setInterval(async () => {
        try {
            const statusRes = await fetch(`/status/${checkoutId}`, { cache: 'no-store' });
            const statusData = await statusRes.json();

            if (statusData.status === 'SUCCESS') {
                clearInterval(pollInterval); // Stop polling
                alert("Payment successful! Connecting to internet...");
                
                // Reload or redirect to trigger the router's bypass
                window.location.reload(); 
            } else if (['FAILED', 'CANCELLED'].includes(statusData.status)) {
                clearInterval(pollInterval); // Stop polling
                payButton.disabled = false;
                payButton.textContent = originalText;
                alert(statusData.status === 'CANCELLED'
                    ? "Payment was cancelled. You can try again."
                    : "Payment failed. You can try again.");
            }
        } catch (err) {
            console.error("Polling error:", err);
        }
    }, 3000); // Checks every 3 seconds
            }else{  payButton.disabled = false;
            payButton.textContent = originalText;
        }
        } catch (err) {
            console.error(err);
            payButton.disabled = false;
            payButton.textContent = originalText;
            alert(err.message || "An error occurred while processing payment.");
        }
    });
}
const tbody=document.querySelector('tbody');
if(tbody){
        // Optional: Filter by client MAC if available, or fetch all recent ones
        const clientMac = window.clientMac || '';
const url = `/transactions?mac=${clientMac}`;

fetch(url)
    .then(res => res.json())
    .then(data => {
        const tbody = document.querySelector('table tbody');
        
        // 🔍 DEBUG: Check what your browser console sees
        console.log("API Response Object:", data);

        // ✅ CRITICAL CHECK: Access 'data.sessions' because the array lives inside it
        if (data.success && data.sessions && data.sessions.length > 0) {
            let rowsHtml = '';
            
            data.sessions.forEach(session => {
                const dateObj = new Date(session.createdAt);
                
                const event = `Package: ${session.planName}`;
                const description = `Receipt: ${session.mpesaReceiptNumber || 'Pending'} (${session.phoneNumber})`;
                const dateStr = dateObj.toLocaleDateString();
                const timeStr = dateObj.toLocaleTimeString();
                const status = session.status; 
                const action = status === 'SUCCESS' ? 'Connected' : (status === 'EXPIRED' ? 'Expired' : 'Processing');

                rowsHtml += `
                    <tr>
                        <td>${event}</td>
                        <td>${description}</td>
                        <td>${dateStr}</td>
                        <td>${timeStr}</td>
                        <td>${status}</td>
                        <td>${action}</td>
                    </tr>
                `;
            });

            tbody.innerHTML = rowsHtml;
        } else {
            // This fallback runs if data.sessions is empty or undefined
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No transaction records found</td></tr>`;
        }
    })
    .catch(err => console.error('Error fetching transactions:', err));
}
function showLogin(){
     const  loadNavbar=document.querySelector(".navbar");
        if(loadNavbar){
            loadNavbar.innerHTML=`
         <img src="logo.jpg" alt="Logo" class="logo">
     <a href="./login.html" class="menu">Home</a>
      <a href="./admin.html" class="menu">Login</a>
     <a href="./transcation.html" class="menu">Transactions</a> `;
    }
   const  loginContainer=document.querySelector(".registers");
   if(loginContainer){
     loginContainer.innerHTML=`
     <div class="login-container">
         <h2>Admin Login</h2>
            <p>Please enter your credentials to access the admin panel.</p> 
              <p id="message"></p> 
            <form id="register" method="POST">
            <div class="form-group">
            <label for="username">Username:</label>
            <input type="text" id="username" name="username" required>
                 </div>
                <div class="form-group">
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" required>
            </div>
            <button type="submit" class="login-btn">Login</button>
         </div>
      
     `;
        const adminForm = document.getElementById('register');
        if(adminForm){
        adminForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();     
        
            try {
                const response = await fetch('/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
     });  
                            
                            const result = await response.json();
                            const messageElement = document.getElementById('message');
                            if (result.success) {
                                messageElement.style.color = 'green';
                                messageElement.textContent = result.message;
                                setTimeout(() => {
                                    messageElement.textContent = '';
                                }, 3000); // Clear message after 3 seconds
                                await showDashboard(); // Call the function to display the dashboard
                            } else {
                                setTimeout(() => {
                                    messageElement.textContent = '';
                                }, 3000); // Clear message after 3 seconds
                                messageElement.style.color = 'red'; 
                                messageElement.textContent = `Registration failed: ${result.message}`;
                            }
                           
                                        
                        } catch (error) {
                            console.error('Error during registration:', error);
                            alert('An error occurred during registration. Please try again.');
                            }
                        });}
}
}

 async function showDashboard(){
    try{
    const  res=await fetch("/summary", { cache: 'no-store' });
    const summaryData = await res.json().catch(() => ({}));
    const data = summaryData.data || {};
    if(res.status===401){
        console.log(summaryData.message);   
        showLogin();
        return;
    }else if(res.status===200){
        const  loadNavbar=document.querySelector(".navbar");
        if(loadNavbar){
            loadNavbar.innerHTML=`
         <img src="logo.jpg" alt="Logo" class="logo">
     <a href="./login.html" class="menu">Home</a>
      <a href="./admin.html" class="menu" style="display: none;">Login</a>
     <a href="./transcation.html" class="menu">Transactions</a> 
     <button id="logoutBtn" class="menu">Logout</button>
     `;
        const logoutBtn = document.getElementById('logoutBtn');
        if(logoutBtn){
            logoutBtn.addEventListener('click', async () => {
                try {
                    const response = await fetch('/logout', {       
                     method: 'GET', cache: 'no-store' });
                    const result = await response.json();
                    if (result.success) {
                       console.log(result.message);
                        showLogin(); // Show login form after logout
                    } else {
                        alert('Logout failed: ' + result.message);
                    }
                    }catch (error) {
                    console.error('Error during logout:', error);
                }
        })
            
            }
        }
        const  loginContainer=document.querySelector(".registers");
          let  summaryHtml="";
        if(loginContainer){
        const summaryArray = data.summary || [];
            summaryHtml+=`
          <div class="dash-container">
        <div class="dash">Username:<strong>${data.username || 'N/A'}</strong></div>
           <div class="dash">Amount:<strong>${data.collected || 'N/A'}</strong></div>
               <div class="dash">Amount Today:<strong>${
                summaryArray.filter(record => {
                    const today = new Date();
                    const recordDate = new Date(record.createdAt);
                    return recordDate.toDateString() === today.toDateString();
                }).reduce((acc, record) => acc + (record.planName ? ({"30min":5,"1hr":10,"2hrs":20,"3hrs":30,"4hrs":40,"5hrs":50,"10hrs":100,"1day":200,"4day":250,"7day":350,"15day":500,"1month":1000}[record.planName] || 0) : 0), 0) || '0'

               }</strong></div>
             </div> 
        <div class="data">
            <table>
                <caption>Recent Updates</caption>
                <thead>
                    <tr>
                        <th>Event</th>
                        <th>Description</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>`;
        summaryArray.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach(record => {
          summaryHtml += `  
          <tr>
                <td>Plan: ${record.planName || 'N/A'}</td>
                <td>Receipt:${record.mpesaReceiptNumber || 'N/A'}</td>
                <td>${new Date(record.createdAt).toLocaleDateString()}</td>
                <td>${new Date(record.createdAt).toLocaleTimeString()}</td>
                <td>${record.status || 'N/A'}</td>
                <td><button class="deleteButton" data-id="${record._id}">Delete</button></td>
            </tr>
            </tr>
         `;
    })
    summaryHtml += `
                </tbody>
            </table>
        </div>
    `;

         loginContainer.innerHTML=summaryHtml;
         const deleteButtons = document.querySelectorAll('.deleteButton');
        deleteButtons.forEach(button => {
            button.addEventListener('click', async (event) => {
                const recordId = event.target.dataset.id;
                if (!confirm('Are you sure you want to delete this record?')) {
                    return;
                }
                try {
                    const response = await fetch(`/delete/${recordId}`, {
                        method: 'DELETE',
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    });
                    const result = await response.json();
                    if (result.success) {
                        alert(result.message);
                        showDashboard(); // Refresh the dashboard after deletion
                    } else {
                        alert('Deletion failed: ' + result.message);
                    }
                } catch (error) {
                    console.error('Error during deletion:', error);
                }
            });
        });
    }
}else{
    showLogin();
}
 }catch(error){
    console.error('Error fetching summary:', error);
    showLogin();
}
 }

showDashboard();