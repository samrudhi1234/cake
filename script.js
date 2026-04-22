document.addEventListener("DOMContentLoaded", () => {
    // 1. 3D Cube Infinite Rotation
    const cubeWrapper = document.getElementById("cubeWrapper");
    if (cubeWrapper && window.gsap) {
        gsap.to(cubeWrapper, {
            rotationX: 360,
            duration: 20,
            repeat: -1,
            ease: "none"
        });
    }

    // 2. Background Text Opacity on Scroll
    const bgText = document.getElementById("bgText");
    if (bgText) {
        window.addEventListener("scroll", () => {
            const scrollY = window.scrollY;
            const opacity = Math.max(0, 0.3 - (scrollY / 1000));
            bgText.style.opacity = opacity.toString();
            bgText.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.3}px))`;
        });
    }

    // 3. Price Calculator Logic
    const slider = document.getElementById("priceSlider");
    const display = document.getElementById("priceDisplay");

    if (slider && display) {
        const updatePrice = () => {
            const value = parseInt(slider.value, 10);
            const price = value * 125;
            display.innerText = price.toLocaleString();
        };

        slider.addEventListener("input", updatePrice);
        updatePrice();
    }

    // 4. Catalogue Filters
    const filterBtns = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove("active"));
            // Add to clicked
            btn.classList.add("active");

            const filterValue = btn.getAttribute("data-filter");

            projectCards.forEach(card => {
                const categories = card.getAttribute("data-category");
                if (filterValue === "all" || categories.includes(filterValue)) {
                    card.style.display = "flex";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });

    // 5. Order Modal Logic
    const modal = document.getElementById("orderModal");
    const closeBtn = document.querySelector(".close-modal");
    const preOrderBtns = document.querySelectorAll(".pre-order-btn");
    const form = document.getElementById("orderForm");

    // Hidden inputs for state
    const selectedCakeNameInput = document.getElementById("selectedCakeName");
    const selectedCakeDetailsInput = document.getElementById("selectedCakeDetails");

    const openModal = () => {
        modal.style.display = "flex";
    };

    const closeModal = () => {
        modal.style.display = "none";
        form.reset(); // Clear form on close
        document.getElementById("pincodeStatus").innerText = "";
        document.querySelector(".submit-order-btn").disabled = true;
        const directBtn = document.querySelector(".submit-direct-btn");
        if (directBtn) directBtn.disabled = true;
    };

    preOrderBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            // Find relative select dropdown
            const cardInfo = e.target.closest(".card-info");
            const selectElement = cardInfo.querySelector(".weight-select");

            const cakeName = selectElement.getAttribute("data-cake");
            const selectedWeightPrice = selectElement.value; // e.g. "0.5kg (4-6 people) - ₹900"

            selectedCakeNameInput.value = cakeName;
            selectedCakeDetailsInput.value = selectedWeightPrice;

            openModal();
        });
    });

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    // 6. Pincode Logic
    const checkPincodeBtn = document.getElementById("checkPincode");
    const pincodeInput = document.getElementById("pincode");
    const pincodeStatus = document.getElementById("pincodeStatus");
    const submitBtn = document.querySelector(".submit-order-btn");
    const directBtn = document.querySelector(".submit-direct-btn");

    checkPincodeBtn.addEventListener("click", () => {
        const val = pincodeInput.value.trim();
        if (val.length === 6 && !isNaN(val)) {
            // Dummy logic: let's say all Mumbai 400xxx pincodes are valid
            if (val.startsWith("400") || val.startsWith("411")) {
                pincodeStatus.innerText = " Delivery available to this location (5 KM Radius)!";
                pincodeStatus.style.color = "var(--success-green)";
                submitBtn.disabled = false;
                if (directBtn) directBtn.disabled = false;
            } else {
                pincodeStatus.innerText = " Sorry, we do not deliver to this pincode yet.";
                pincodeStatus.style.color = "var(--danger-red)";
                submitBtn.disabled = true;
                if (directBtn) directBtn.disabled = true;
            }
        } else {
            pincodeStatus.innerText = " Please enter a valid 6-digit pincode.";
            pincodeStatus.style.color = "var(--danger-red)";
            submitBtn.disabled = true;
            if (directBtn) directBtn.disabled = true;
        }
    });

    // 7. Form Submit -> WhatsApp / Direct

    if (directBtn) {
        directBtn.addEventListener("click", () => {
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const cake = selectedCakeNameInput.value;
            const details = selectedCakeDetailsInput.value;
            const pin = pincodeInput.value;
            const date = document.getElementById("deliveryDate").value;

            const order = {
                id: "ORD-" + Math.floor(Math.random() * 1000000),
                item: cake,
                details: details,
                pincode: pin,
                deliveryDate: date,
                status: "Pending",
                timestamp: new Date().toISOString()
            };

            // Save to localStorage
            let orders = JSON.parse(localStorage.getItem("nandai_orders")) || [];
            orders.push(order);
            localStorage.setItem("nandai_orders", JSON.stringify(orders));

            alert(`Order placed directly and saved successfully!\n\nOrder ID: ${order.id}\nItem: ${cake}\nDelivery: ${date}`);
            closeModal();
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const cake = selectedCakeNameInput.value;
        const details = selectedCakeDetailsInput.value;
        const pin = pincodeInput.value;
        const date = document.getElementById("deliveryDate").value;

        let msg = `*New Bakery Order (Advance 50%)*%0A%0A`;
        msg += `*Item:* ${cake}%0A`;
        msg += `*Details:* ${details}%0A`;
        msg += `*Delivery Date:* ${date}%0A`;
        msg += `*Pincode:* ${pin}%0A%0A`;
        msg += `_I agree to pay 50% advance to confirm this booking._`;

        const waUrl = `https://wa.me/919503042491?text=${msg}`;
        window.open(waUrl, "_blank");
        closeModal();
    });
});
