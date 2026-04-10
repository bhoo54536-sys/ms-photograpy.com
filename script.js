
document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.slide-up').forEach(el => {
        observer.observe(el);
    });

    // 3. Booking Form Logic (Show/Hide Hourly option)
    const serviceTypeSelect = document.getElementById('service-type');
    const hourlyOptionsDiv = document.getElementById('hourly-options');
    const hoursInput = document.getElementById('hours');

    serviceTypeSelect.addEventListener('change', (e) => {
        if (e.target.value === 'hourly') {
            hourlyOptionsDiv.style.display = 'block';
            hoursInput.required = true;
        } else {
            hourlyOptionsDiv.style.display = 'none';
            hoursInput.required = false;
        }
    });

    // 4. Form Submission Mock -> Real Backend Call
    const bookingForm = document.getElementById('booking-form');
    const successMsg = document.getElementById('success-msg');

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = bookingForm.querySelector('button');
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            serviceType: document.getElementById('service-type').value,
            hours: document.getElementById('hours').value,
            message: document.getElementById('message').value,
        };

        try {
            const response = await fetch('http://localhost:3000/api/book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            
            if (response.ok) {
                successMsg.textContent = data.message || 'Thank you! We will get back to you shortly.';
                successMsg.style.color = 'var(--accent)';
                bookingForm.reset();
                hourlyOptionsDiv.style.display = 'none';
            } else {
                successMsg.textContent = data.error || 'Failed to submit. Please try again.';
                successMsg.style.color = 'red';
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            successMsg.textContent = 'Network error. Make sure the backend is running.';
            successMsg.style.color = 'red';
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
            successMsg.style.display = 'block';

            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 5000);
        }
    });

    // 6. Portfolio Modal Logic
    const modal = document.getElementById('portfolio-modal');
    const closeModal = document.getElementById('close-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const portfolioGrid = document.getElementById('portfolio-grid');

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    // 7. Lightbox Logic
    const photoLightbox = document.getElementById('photo-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightbox = document.getElementById('close-lightbox');

    if (closeLightbox) {
        closeLightbox.addEventListener('click', () => {
            photoLightbox.classList.remove('show');
        });
    }

    if (photoLightbox) {
        photoLightbox.addEventListener('click', (e) => {
            if (e.target !== lightboxImg) {
                photoLightbox.classList.remove('show');
            }
        });
    }

    const openModal = (title, image) => {
        modalTitle.textContent = title + " Portfolio";
        modalDesc.textContent = "Take a look at our recent work for " + title;
        portfolioGrid.innerHTML = '';

        // Generate mockup portfolio gallery based on the service image
        const numImages = Math.floor(Math.random() * 3) + 4; // 4 to 6 images
        for (let i = 0; i < numImages; i++) {
            const item = document.createElement('div');
            item.className = 'portfolio-item';
            item.style.backgroundImage = `url('${image}')`;
            
            // Add slight zoom/flip variation for mockup feeling
            if (i % 2 !== 0) item.style.transform = "scaleX(-1)";
            
            // Open full photo when clicked
            item.addEventListener('click', () => {
                lightboxImg.src = image;
                if (i % 2 !== 0) lightboxImg.style.transform = "scaleX(-1)"; // maintain the flip
                else lightboxImg.style.transform = "scaleX(1)";
                photoLightbox.classList.add('show');
            });

            portfolioGrid.appendChild(item);
        }

        modal.classList.add('show');
    };

    // 5. Dynamic Services & Image Samples Loading
    const loadServices = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/services');
            if (res.ok) {
                const services = await res.json();
                const grid = document.querySelector('.services-grid');
                if (grid) {
                    grid.innerHTML = ''; // clear static ones
                    services.forEach(service => {
                        const card = document.createElement('div');
                        card.className = 'service-card slide-up';
                        card.style.transitionDelay = service.delay;
                        card.innerHTML = `
                            <div class="card-img" style="background-image: url('${service.image}');"></div>
                            <div class="card-body">
                                <h3>${service.title}</h3>
                                <p>${service.description}</p>
                            </div>
                        `;
                        
                        card.addEventListener('click', () => {
                            openModal(service.title, service.image);
                        });

                        grid.appendChild(card);
                        observer.observe(card); // Observer re-attach
                    });
                }
            }
        } catch (error) {
            console.error('Could not load services from backend, attaching static listeners:', error);
            // Fallback: Attach listeners to statically generated cards
            document.querySelectorAll('.service-card').forEach(card => {
                card.addEventListener('click', () => {
                    const title = card.querySelector('h3').textContent;
                    // Extract URL from background-image via regex
                    const bgUrlMatch = card.querySelector('.card-img').style.backgroundImage.match(/url\(["']?([^"']+)["']?\)/);
                    const imgUrl = bgUrlMatch ? bgUrlMatch[1] : '';
                    openModal(title, imgUrl);
                });
            });
        }
    };

    loadServices();
});
