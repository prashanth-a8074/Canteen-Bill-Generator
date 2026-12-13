
async function generateBill() {
    const studentName = document.getElementById("studentName").value.trim();

    const quantities = {
        "Veg biryani": Number(document.getElementById("biryani").value),
        "Masala dosa": Number(document.getElementById("dosa").value),
        "Tea": Number(document.getElementById("tea").value)
    };

    const result = document.getElementById("result");

    if (!studentName) {
        result.innerHTML = '<p class="error">Please enter student name</p>';
        return;
    }

    for (const qty of Object.values(quantities)) {
        if (!Number.isInteger(qty) || qty < 0) {
            result.innerHTML = '<p class="error">Enter valid quantities</p>';
            return;
        }
    }

    try {
        const response = await fetch("/api/bill", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                studentName,
                quantities
            })
        });

        const data = await response.json();

        if (!response.ok) {
            result.innerHTML = `
                <p class="error">${data.error}</p>
            `;
            return;
        }

        const bill = data.order;

        result.innerHTML = `
            <div class="bill">
                <h3>Bill ${bill.orderId}</h3>

                <p>Student: ${bill.studentName}</p>

                ${bill.items.map(item => `
                    <p>
                        ${item.name} × ${item.qty}
                        = ₹${item.amount.toFixed(2)}
                    </p>
                `).join("")}

                <hr>

                <p>Subtotal: ₹${bill.subtotal.toFixed(2)}</p>

                <p>GST 5%: ₹${bill.gst.toFixed(2)}</p>

                <p class="bill-total">
                    Total: ₹${bill.total.toFixed(2)}
                </p>

                <p class="success">✓ Order saved</p>
            </div>
        `;

    } catch (error) {
        result.innerHTML = `
            <p class="error">Server error. Please try again.</p>
        `;

        console.error(error);
    }
}
