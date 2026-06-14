document.addEventListener("DOMContentLoaded", () => {
    // UI Elements Selector References
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryGrid = document.getElementById("gallery-grid");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = document.querySelector(".lightbox-close");
    const prevBtn = document.querySelector(".prev-btn");
    const nextBtn = document.querySelector(".next-btn");

    // Upload Elements
    const toggleUploadBtn = document.getElementById("toggle-upload-btn");
    const uploadForm = document.getElementById("upload-form");
    const imgFileInput = document.getElementById("img-file");
    const fileLabel = document.querySelector(".file-label");

    let visibleImages = [];
    let currentGlobalIndex = 0;

    // --- Toggle Form Presentation Logic ---
    toggleUploadBtn.addEventListener("click", () => {
        uploadForm.classList.toggle("hidden");
        if(!uploadForm.classList.contains("hidden")) {
            uploadForm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });

    // Update custom label when a file is ready
    imgFileInput.addEventListener("change", (e) => {
        if(e.target.files.length > 0) {
            fileLabel.innerHTML = `<i class="fa-solid fa-check"></i> ${e.target.files[0].name.substring(0, 12)}...`;
            fileLabel.style.background = "#1a1a1a";
            fileLabel.style.color = "#white";
        }
    });

    // --- Processing Form Submissions ---
    uploadForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const title = document.getElementById("img-title").value;
        const category = document.getElementById("img-category").value;
        const urlInput = document.getElementById("img-url").value;
        const fileInput = imgFileInput.files[0];

        if (!urlInput && !fileInput) {
            alert("Please provide an image link URL or attach a file asset.");
            return;
        }

        if (fileInput) {
            const reader = new FileReader();
            reader.onload = function(event) {
                createNewGalleryItem(event.target.result, title, category);
            };
            reader.readAsDataURL(fileInput);
        } else {
            createNewGalleryItem(urlInput, title, category);
        }

        // Reset form controls state
        uploadForm.reset();
        fileLabel.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Choose File`;
        fileLabel.style.background = "";
        fileLabel.style.color = "";
        uploadForm.classList.add("hidden");
    });

    function createNewGalleryItem(src, title, category) {
        const item = document.createElement("div");
        item.className = `gallery-item ${category}`;
        
        // Randomly vary sizes for the dynamic masonry presentation look
        if (Math.random() > 0.5) {
            item.style.gridRow = "span 2";
        }

        item.innerHTML = `
            <img src="${src}" alt="${title}">
            <div class="item-overlay">
                <h4>${title}</h4>
                <span class="item-cat">${category}</span>
            </div>
        `;

        // Bind standard click event listener pipeline to target child instance
        bindGalleryItemEvent(item);
        
        // Insert new element at the beginning of the list layout container
        galleryGrid.insertBefore(item, galleryGrid.firstChild);
        
        // Auto navigate directly into updated category filter state view window
        const activeFilter = document.querySelector(".filter-btn.active").getAttribute("data-filter");
        if (activeFilter !== "all" && activeFilter !== category) {
            document.querySelector(`.filter-btn[data-filter="${category}"]`).click();
        } else {
            updateVisibleItemsList();
        }
        
        document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
    }

    // --- Interactive Category Filters Logic ---
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            const filterValue = button.getAttribute("data-filter");
            const items = document.querySelectorAll(".gallery-item");

            items.forEach(item => {
                if (filterValue === "all" || item.classList.contains(filterValue)) {
                    item.classList.remove("hide");
                } else {
                    item.classList.add("hide");
                }
            });
            updateVisibleItemsList();
        });
    });

    window.setFilter = function(categoryClass) {
        const targetBtn = document.querySelector(`.filter-btn[data-filter="${categoryClass}"]`);
        if (targetBtn) {
            targetBtn.click();
            document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
        }
    };

    function updateVisibleItemsList() {
        const items = document.querySelectorAll(".gallery-item");
        visibleImages = Array.from(items).filter(item => !item.classList.contains("hide"));
    }

    // --- Modern Fullscreen Lightbox Interface System ---
    function bindGalleryItemEvent(element) {
        element.addEventListener("click", () => {
            updateVisibleItemsList();
            currentGlobalIndex = visibleImages.indexOf(element);
            renderLightboxItem(element);
            lightbox.classList.add("active");
            document.body.style.overflow = "hidden";
        });
    }

    function renderLightboxItem(element) {
        const targetImgSrc = element.querySelector("img").src;
        const targetTitle = element.querySelector(".item-overlay h4").innerText;
        
        lightboxImg.src = targetImgSrc;
        lightboxCaption.innerText = targetTitle;
    }

    function navigateLightbox(direction) {
        currentGlobalIndex += direction;
        if (currentGlobalIndex < 0) currentGlobalIndex = visibleImages.length - 1;
        if (currentGlobalIndex >= visibleImages.length) currentGlobalIndex = 0;
        
        renderLightboxItem(visibleImages[currentGlobalIndex]);
    }

    // Bind initial setup triggers on index array load instances
    document.querySelectorAll(".gallery-item").forEach(item => bindGalleryItemEvent(item));

    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); navigateLightbox(-1); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); navigateLightbox(1); });
    
    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    function closeLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "auto";
    }

    document.addEventListener("keydown", (e) => {
        if (!lightbox.classList.contains("active")) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") navigateLightbox(-1);
        if (e.key === "ArrowRight") navigateLightbox(1);
    });

    updateVisibleItemsList();
});