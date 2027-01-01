
// 1. Store tickets as JavaScript objects


let tickets = JSON.parse(
    localStorage.getItem("supportDeskTickets") 
) || [
    {
        customer: "Rahul Kumar",
        issue: "Order not delivered",
        status: "Open",
        priority: "High"
    },
    {
        customer: "Priya Sharma",
        issue: "Refund request",
        status: "Resolved",
        priority: "Medium"
    },
    {
        customer: "Arun Kumar",
        issue: "Damaged product",
        status: "Open",
        priority: "High"
    },
    {
        customer: "Mohamed",
        issue: "Payment Failed",
        status: "In Progress",
        priority: "High"
    },
    {
        customer: "Mohamed",
        issue: "Login not working",
        status: "Open",
        priority: "Medium"
    },
    {
        customer: "Priya",
        issue: "Unable to reset password",
        status: "Open",
        priority: "Low"
    }
];

// Give an ID to tickets that don't have one
tickets.forEach(function(ticket,index){
    if(!ticket.id || ticket.id === "undefined") {
        ticket.id = "T-" + (Date.now() + index);

    }
});     

// Save tickets with their new IDs
saveTickets();

// Save tickets in browser storage
function saveTickets() {
    localStorage.setItem(
        "supportDeskTickets",
        JSON.stringify(tickets)
    );
}

// 2. Find HTML elements
const ticketForm = document.getElementById("ticketForm");
const customerName = document.getElementById("customerName");
const issue = document.getElementById("issue");
const recentTickets = document.getElementById("recentTickets");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");

// Edit Ticket Popup Elements
const editModal = document.getElementById("editModal");
const editCustomer = document.getElementById("editCustomer");
const editIssue = document.getElementById("editIssue");
const saveEditButton = document.getElementById("saveEditButton");
const cancelEditButton = document.getElementById("cancelEditButton");

// Dark ModeFunctionality
const darkModeButton = document.getElementById("darkModeButton");

darkModeButton.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");
});

// Store the index of the ticket being edited
let editingTicketId = null;
// 3. Display all tickets
function displayTickets() {

    recentTickets.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;

    tickets.forEach(function(ticket, index) {

        const ticketText = ticket.customer + " " + ticket.issue;

       if (
    !ticketText.toLowerCase().includes(searchText) ||
    (selectedPriority !== "All" && ticket.priority !== selectedPriority) ||
    (selectedStatus !== "All" && ticket.status !== selectedStatus)
) {
    return;
}
        const card = document.createElement("div");
        card.className = "ticket-card";

        const details = document.createElement("p");
        details.textContent = ticket.issue + " - " + ticket.customer;

    // Display Ticket ID
    const ticketId = document.createElement("p");
    ticketId.textContent = "Ticket ID: " + ticket.id;

        const status = document.createElement("select");

        const statuses = ["Open", "In Progress", "Resolved"];

        statuses.forEach(function(item) {
            const option = document.createElement("option");
            option.value = item;
            option.textContent = item;
            status.appendChild(option);
        });

        status.value = ticket.status;

const priority = document.createElement("select");

const priorities = ["Low", "Medium", "High"];

priorities.forEach(function(item) {
    const option = document.createElement("option");

    option.value = item;
    option.textContent = item;

    priority.appendChild(option);
});

priority.value = ticket.priority;

priority.addEventListener("change", function() {
    
    const  ticketToUpdate = tickets.find(function(item) {
        return item.id = ticket.id;
    });
    if (ticketToUpdate) {
        ticketToUpdate.priority = priority.value;
        saveTickets();
    }
});


    // Update ticket status when dropdown changes
        status.addEventListener("change", function() {
            
          const ticketToUpdate = tickets.find(function(item) {
            return item.id === ticket.id;

          });   

          if (ticketToUpdate) {
            ticketToUpdate.status = status.value;
            saveTickets();
            updateStatistics();
          }
        });

       card.appendChild(ticketId); 
       card.appendChild(details);
       card.appendChild(status);
       card.appendChild(priority);
      
    
    

    //Create Edit Button
    const editButton = document.createElement("button");
    editButton.textContent ="Edit";

    //Open popup when Edit is clicked 
    editButton.addEventListener("click",function() {

        editingTicketId = ticket.id;

        editCustomer.value = ticket.customer;
        editIssue.value = ticket.issue;

        editModal.style.display = "flex";

    });
        card.appendChild(editButton);
        
    // Create Delete Button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    
    // Delete ticket When Clicked
    deleteButton.addEventListener("click",function() {

        const confirmDelete = confirm("Are you sure you want to delete this ?");

        if (confirmDelete) {
            
            const ticketIdToDelete = ticket.id;

            tickets = tickets.filter(function(item) {
               return item.id !== ticketIdToDelete;    
            });

            saveTickets();
            displayTickets();
        }
    });
    card.appendChild(deleteButton)
        recentTickets.appendChild(card);  

    });

    updateStatistics();
}

// 4. Add a new ticket
ticketForm.addEventListener("submit", function(event) {

    event.preventDefault();

   const newTicket = {
    id: "T-" + Date.now(),
    customer: customerName.value.trim(),
    issue: issue.value.trim(),
    status: "Open",
    priority: "Medium"
};
    if (!newTicket.customer || !newTicket.issue) {
        return;
    }

    tickets.push(newTicket);
saveTickets();

    ticketForm.reset();
    saveTickets();
displayTickets();
});

// 5. Search tickets
searchInput.addEventListener("input", function() {
    displayTickets();
});
priorityFilter.addEventListener("change", function() {
    displayTickets();
});
statusFilter.addEventListener("change",function() {
    displayTickets();
});

// 6. Update dashboard statistics
function updateStatistics() {

    const total = tickets.length;

    const open = tickets.filter(function(ticket) {
        return ticket.status === "Open";
    }).length;

    const resolved = tickets.filter(function(ticket) {
        return ticket.status === "Resolved";
    }).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("openCount").textContent = open;
    document.getElementById("resolvedCount").textContent = resolved;
}

// Save Edited  Ticket
saveEditButton.addEventListener("click",function() {

    const updatedCustomer = editCustomer.value.trim();
    const updatedIssue = editIssue.value.trim();

    if(!updatedCustomer || !updatedIssue)  {
        alert("Please fill in all fields.");
        return;
    }

    if(editingTicketId === null) {
        return;
    } 

    const ticketToEdit = tickets.find(function(ticket) {
        return ticket.id === editingTicketId;
    });

    if (!ticketToEdit) {
        return;
    }

    ticketToEdit.customer = updatedCustomer;
    ticketToEdit.issue = updatedIssue;

    saveTickets();

    editModal.style.display = "none";

    editingTicketId = null;

    displayTickets();

});

// Cancel Editing 
cancelEditButton.addEventListener("click", function () {

    editModal.style.display = "none";

    editingTicketId = null;
});
// 7. Initial display
displayTickets();
