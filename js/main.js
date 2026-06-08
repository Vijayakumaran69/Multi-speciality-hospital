/* ==========================================================================
   MEDISPHERE MULTI-SPECIALTY HOSPITAL - INTERACTIVE ENGINE & ANIMATIONS (2026)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- REGISTER GSAP PLUGINS ---
    gsap.registerPlugin(ScrollTrigger);

    // --- INITIALIZE LENIS SMOOTH SCROLLING ---
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);


    // --- STICKY NAV BAR HEADER ---
    const mainHeader = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
        
        // Highlight active nav links on scroll
        const sections = document.querySelectorAll('section[id]');
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });


    // --- MOBILE DRAWER NAVIGATION ---
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    const closeDrawerBtn = document.querySelector('.close-drawer');
    const drawerLinks = document.querySelectorAll('.drawer-link');
    
    const openMobileDrawer = () => {
        mobileDrawer.classList.add('open');
        lenis.stop(); // Lock scroll when menu is open
    };
    
    const closeMobileDrawer = () => {
        mobileDrawer.classList.remove('open');
        lenis.start(); // Unlock scroll
    };

    mobileToggle.addEventListener('click', openMobileDrawer);
    closeDrawerBtn.addEventListener('click', closeMobileDrawer);
    drawerLinks.forEach(link => link.addEventListener('click', closeMobileDrawer));


    // --- LUCIDE ICONS PARSING ---
    lucide.createIcons();


    // --- HERO STATS COUNT-UP ANIMATION ---
    const heroStatsSection = document.querySelector('.hero-stats-panel');
    const statItems = document.querySelectorAll('.stat-item');

    gsap.fromTo(statItems, 
        { opacity: 0, y: 30 },
        {
            opacity: 1, 
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: heroStatsSection,
                start: 'top 90%',
                once: true,
                onEnter: () => {
                    // Start individual numbers countup
                    statItems.forEach(item => {
                        const target = parseInt(item.getAttribute('data-stat'), 10);
                        const counterSpan = item.querySelector('.counter');
                        
                        gsap.to(counterSpan, {
                            innerText: target,
                            duration: 2.2,
                            snap: { innerText: 1 },
                            ease: 'power2.out',
                            onUpdate: function() {
                                counterSpan.innerHTML = Math.ceil(this.targets()[0].innerText);
                            }
                        });
                    });
                }
            }
        }
    );


    // --- SECTION 2: THE JOURNEY (VERTICAL TIMELINE PINNED) ---
    const timelineStages = document.querySelectorAll('.timeline-stage');
    const progressBar = document.querySelector('.timeline-progress-bar');
    
    // Animate progress bar filling on scroll
    gsap.fromTo(progressBar, 
        { height: '0%' },
        {
            height: '100%',
            ease: 'none',
            scrollTrigger: {
                trigger: '.timeline-stages',
                start: 'top 40%',
                end: 'bottom 60%',
                scrub: true
            }
        }
    );

    // Stagger timeline stages reveal and marker highlights
    timelineStages.forEach((stage, idx) => {
        gsap.fromTo(stage.querySelector('.stage-content'),
            { opacity: 0.2, y: 40 },
            {
                opacity: 1,
                y: 0,
                scrollTrigger: {
                    trigger: stage,
                    start: 'top 75%',
                    end: 'bottom 40%',
                    toggleActions: 'play reverse play reverse',
                    onEnter: () => stage.classList.add('active'),
                    onLeaveBack: () => stage.classList.remove('active'),
                    onEnterBack: () => stage.classList.add('active'),
                    onLeave: () => stage.classList.remove('active')
                }
            }
        );
    });
    // --- SECTION 3: SPECIALTIES SHOWCASE (MANUAL CAROUSEL) ---
    const carouselContainer = document.querySelector('.specialties-carousel-container');
    const specPrevBtn = document.querySelector('.specialties-carousel-wrapper .prev-btn');
    const specNextBtn = document.querySelector('.specialties-carousel-wrapper .next-btn');
    const specProgressBar = document.getElementById('specialtiesProgressBar');
    const specCounter = document.getElementById('specialtiesCounter');
    const specPanels = document.querySelectorAll('.specialty-panel');

    if (carouselContainer) {
        const getScrollStep = () => {
            if (specPanels.length > 0) {
                const panelWidth = specPanels[0].offsetWidth;
                // Get the computed gap between cards
                const style = window.getComputedStyle(document.querySelector('.specialty-panels'));
                const gap = parseInt(style.gap) || 32;
                return panelWidth + gap;
            }
            return 432;
        };

        // Click behaviors
        if (specNextBtn) {
            specNextBtn.addEventListener('click', () => {
                carouselContainer.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
            });
        }

        if (specPrevBtn) {
            specPrevBtn.addEventListener('click', () => {
                carouselContainer.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
            });
        }

        // Update indicators
        const updateCarouselState = () => {
            const scrollLeft = carouselContainer.scrollLeft;
            const maxScroll = carouselContainer.scrollWidth - carouselContainer.clientWidth;
            
            // Progress Bar
            const percent = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;
            if (specProgressBar) {
                specProgressBar.style.width = `${percent}%`;
            }
            
            // Buttons Disabled States
            if (specPrevBtn) {
                if (scrollLeft <= 5) {
                    specPrevBtn.classList.add('disabled');
                    specPrevBtn.disabled = true;
                } else {
                    specPrevBtn.classList.remove('disabled');
                    specPrevBtn.disabled = false;
                }
            }
            
            if (specNextBtn) {
                if (scrollLeft >= maxScroll - 5) {
                    specNextBtn.classList.add('disabled');
                    specNextBtn.disabled = true;
                } else {
                    specNextBtn.classList.remove('disabled');
                    specNextBtn.disabled = false;
                }
            }
            
            // Counter
            const step = getScrollStep();
            const activeIndex = Math.min(
                Math.round(scrollLeft / step) + 1,
                specPanels.length
            );
            if (specCounter) {
                specCounter.innerText = `${activeIndex} / ${specPanels.length}`;
            }
        };

        // Scroll listener (native scroll + trackpad + drag)
        carouselContainer.addEventListener('scroll', updateCarouselState);
        window.addEventListener('resize', updateCarouselState);

        // Click-and-drag scroll behavior on Desktop
        let isDown = false;
        let startX;
        let scrollLeftVal;

        carouselContainer.addEventListener('mousedown', (e) => {
            isDown = true;
            carouselContainer.classList.add('dragging');
            startX = e.pageX - carouselContainer.offsetLeft;
            scrollLeftVal = carouselContainer.scrollLeft;
            
            // Temporarily disable scroll snapping during drag for fluid movement
            carouselContainer.style.scrollSnapType = 'none';
            carouselContainer.style.scrollBehavior = 'auto';
        });

        const endDrag = () => {
            if (!isDown) return;
            isDown = false;
            carouselContainer.classList.remove('dragging');
            
            // Restore smooth snap transitions
            carouselContainer.style.scrollSnapType = 'x mandatory';
            carouselContainer.style.scrollBehavior = 'smooth';
            
            // Snap to nearest panel on drag release
            const scrollLeft = carouselContainer.scrollLeft;
            const step = getScrollStep();
            const nearestCardIndex = Math.round(scrollLeft / step);
            carouselContainer.scrollTo({ left: nearestCardIndex * step, behavior: 'smooth' });
        };

        carouselContainer.addEventListener('mouseup', endDrag);
        carouselContainer.addEventListener('mouseleave', endDrag);

        carouselContainer.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - carouselContainer.offsetLeft;
            const walk = (x - startX) * 1.5; // Drag speed multiplier
            carouselContainer.scrollLeft = scrollLeftVal - walk;
        });

        // Initialize state
        setTimeout(updateCarouselState, 150);

        // 3D Tilt Parallax Effect on Specialties Cards
        specPanels.forEach(card => {
            const inner = card.querySelector('.panel-inner');
            if (!inner) return;
            
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                // Tilt rotation values
                const rotateX = (centerY - y) / 12;
                const rotateY = (x - centerX) / 12;
                
                gsap.to(inner, {
                    rotateX: rotateX,
                    rotateY: rotateY,
                    transformPerspective: 1000,
                    duration: 0.3,
                    ease: 'power1.out'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(inner, {
                    rotateX: 0,
                    rotateY: 0,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            });
        });

        // Staggered entry animation on scroll
        gsap.fromTo(specPanels,
            { opacity: 0, x: 85 },
            {
                opacity: 1,
                x: 0,
                duration: 1.2,
                stagger: 0.1,
                ease: 'power4.out',
                scrollTrigger: {
                    trigger: '.specialties-carousel-container',
                    start: 'top 85%',
                    once: true
                }
            }
        );
    }

    // --- SECTION 4: MEET OUR EXPERTS (TILT EFFECT & ENTRY) ---
    const expertCards = document.querySelectorAll('.expert-card');
    
    // Fade in grid items
    gsap.fromTo(expertCards,
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.experts-grid',
                start: 'top 80%',
                once: true
            }
        }
    );

    // Add Premium mouse tilt effect
    expertCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position inside the card
            const y = e.clientY - rect.top;  // y position inside the card
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate rotational values
            const rotateX = (centerY - y) / 15; // Max 10 degrees tilt
            const rotateY = (x - centerX) / 15;
            
            gsap.to(card, {
                rotateX: rotateX,
                rotateY: rotateY,
                transformPerspective: 1000,
                duration: 0.3,
                ease: 'power1.out'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.6,
                ease: 'power2.out'
            });
        });
    });


    // --- SECTION 5: TECHNOLOGY & FACILITIES (APPLE-STYLE SCROLL REVEAL) ---
    const textBlocks = document.querySelectorAll('.reveal-text-block');
    const mediaContainers = document.querySelectorAll('.media-container');
    
    if (window.innerWidth > 1024) {
        textBlocks.forEach((block, index) => {
            const targetId = block.getAttribute('data-reveal-target');
            
            ScrollTrigger.create({
                trigger: block,
                start: 'top 50%',
                end: 'bottom 50%',
                onEnter: () => activatePanel(targetId, block),
                onEnterBack: () => activatePanel(targetId, block)
            });
        });

        const activatePanel = (targetId, activeBlock) => {
            // Remove active status from all elements
            textBlocks.forEach(b => b.classList.remove('active'));
            mediaContainers.forEach(m => m.classList.remove('active'));
            
            // Activate selected elements
            activeBlock.classList.add('active');
            const matchMedia = document.getElementById(targetId);
            if (matchMedia) {
                matchMedia.classList.add('active');
                
                // Add scale-reveal to image
                gsap.fromTo(matchMedia.querySelector('.reveal-img'),
                    { scale: 1.15, opacity: 0.5 },
                    { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out' }
                );
            }
        };
    } else {
        // Fallback for smaller layouts: simple card expansions
        textBlocks.forEach(block => block.classList.add('active'));
    }


    // --- SECTION 6: PATIENT EXPERIENCE (SVG PATH TRACING) ---
    const activePath = document.querySelector('.flow-path-active');
    const steps = document.querySelectorAll('.flow-step');
    
    if (activePath && window.innerWidth > 1024) {
        // Measure SVG Path Length
        const pathLength = activePath.getTotalLength();
        
        // Setup initial dash properties
        gsap.set(activePath, {
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength
        });
        
        // Draw the line on scroll
        gsap.to(activePath, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
                trigger: '.experience-flow-container',
                start: 'top 60%',
                end: 'bottom 40%',
                scrub: true,
                onUpdate: (self) => {
                    const progress = self.progress;
                    
                    // Highlight steps sequentially based on path progress
                    steps.forEach((step, idx) => {
                        const stepThreshold = idx / (steps.length - 1);
                        if (progress >= stepThreshold - 0.1) {
                            step.classList.add('highlighted');
                        } else {
                            step.classList.remove('highlighted');
                        }
                    });
                }
            }
        });
    } else {
        // Fallback for smaller widths: highlight items directly on viewport entry
        steps.forEach(step => {
            gsap.fromTo(step,
                { opacity: 0.5 },
                {
                    opacity: 1,
                    scrollTrigger: {
                        trigger: step,
                        start: 'top 80%',
                        toggleActions: 'play none none reverse',
                        onEnter: () => step.classList.add('highlighted'),
                        onLeaveBack: () => step.classList.remove('highlighted')
                    }
                }
            );
        });
    }


    // --- SECTION 9: IMPACT STATISTICS COUNT-UP ---
    const metricCards = document.querySelectorAll('.metric-card');
    
    metricCards.forEach(card => {
        const targetValue = parseInt(card.getAttribute('data-metric'), 10);
        const counterSpan = card.querySelector('.counter');
        
        gsap.fromTo(card, 
            { opacity: 0, scale: 0.95 },
            {
                opacity: 1,
                scale: 1,
                duration: 0.8,
                scrollTrigger: {
                    trigger: '.impact-metrics-grid',
                    start: 'top 80%',
                    once: true,
                    onEnter: () => {
                        gsap.to(counterSpan, {
                            innerText: targetValue,
                            duration: 2.5,
                            snap: { innerText: 1 },
                            ease: 'power3.out',
                            onUpdate: function() {
                                if (targetValue >= 1000000) {
                                    // Scale to show Millions
                                    counterSpan.innerHTML = (parseFloat(this.targets()[0].innerText) / 1000000).toFixed(0);
                                } else {
                                    counterSpan.innerHTML = Math.ceil(this.targets()[0].innerText);
                                }
                            }
                        });
                    }
                }
            }
        );
    });


    // --- SECTION 10: PATIENT TESTIMONIALS SLIDER ---
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    let currentSlide = 0;
    let autoPlayTimer;

    const showSlide = (index) => {
        // Reset boundary indices
        if (index >= slides.length) index = 0;
        if (index < 0) index = slides.length - 1;
        
        currentSlide = index;
        
        slides.forEach((slide, idx) => {
            slide.classList.remove('active');
            dots[idx].classList.remove('active');
        });
        
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
        
        // Add smooth slide element transitions
        const activeSlideContent = slides[currentSlide].querySelector('.slide-content');
        gsap.fromTo(activeSlideContent, 
            { opacity: 0, x: 20 },
            { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out' }
        );
        
        resetAutoPlay();
    };

    const nextSlide = () => showSlide(currentSlide + 1);
    const prevSlide = () => showSlide(currentSlide - 1);

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);
    }

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => showSlide(idx));
    });

    const startAutoPlay = () => {
        autoPlayTimer = setInterval(nextSlide, 7000); // Transitions slide every 7 seconds
    };

    const resetAutoPlay = () => {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    };

    // Trigger initial carousel timers
    if (slides.length > 0) {
        startAutoPlay();
    }


    // --- SECTION 11 & 12: APPOINTMENT EXPERIENCE & ROSTER ENGINE ---
    
    // Doctor rosters categorized by clinical department
    const doctorRoster = {
        Cardiology: [
            { name: 'Dr. Adrian Mercer, MD', slots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM'] }
        ],
        Neurology: [
            { name: 'Dr. Evelyn Thorne, PhD', slots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'] }
        ],
        Orthopedics: [
            { name: 'Dr. Marcus Vance, MD', slots: ['08:30 AM', '10:00 AM', '01:00 PM', '02:30 PM'] }
        ],
        Pediatrics: [
            { name: 'Dr. Clara Winters, MD', slots: ['09:00 AM', '11:00 AM', '03:30 PM'] },
            { name: 'Dr. John Miller, MD', slots: ['10:30 AM', '01:30 PM', '04:00 PM'] }
        ],
        Oncology: [
            { name: 'Dr. Julian Foster, PhD', slots: ['09:30 AM', '11:00 AM', '02:30 PM', '03:30 PM'] }
        ],
        Gastroenterology: [
            { name: 'Dr. Sarah Patel, MD', slots: ['08:30 AM', '10:30 AM', '01:00 PM', '04:00 PM'] }
        ],
        Pulmonology: [
            { name: 'Dr. David Reynolds, MD', slots: ['10:00 AM', '01:30 PM', '03:00 PM'] }
        ],
        'General Medicine': [
            { name: 'Dr. Lisa Cho, MD', slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'] },
            { name: 'Dr. Robert Carter, MD', slots: ['09:30 AM', '10:30 AM', '01:30 PM', '02:30 PM', '03:30 PM'] }
        ],
        Urology: [
            { name: 'Dr. Frank Vance, MD', slots: ['10:30 AM', '01:00 PM', '03:30 PM'] }
        ],
        Nephrology: [
            { name: 'Dr. Maria Lopez, MD', slots: ['09:00 AM', '11:30 AM', '02:00 PM'] }
        ]
    };

    const deptSelect = document.getElementById('deptSelect');
    const doctorSelect = document.getElementById('doctorSelect');
    const apptDateInput = document.getElementById('apptDate');
    const timeSlotsGrid = document.getElementById('timeSlotsGrid');
    const packageSelect = document.getElementById('packageSelect');
    
    // Set Minimum date selector limits to today's date
    const todayStr = new Date().toISOString().split('T')[0];
    if (apptDateInput) {
        apptDateInput.setAttribute('min', todayStr);
    }

    // Populate package select values if package CTA clicked
    const packageSelectTriggers = document.querySelectorAll('.select-package-btn');
    packageSelectTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const packName = btn.getAttribute('data-package');
            if (packageSelect) {
                packageSelect.value = packName;
            }
        });
    });

    // Populate doctor selection based on department selection
    if (deptSelect) {
        deptSelect.addEventListener('change', () => {
            const selectedDept = deptSelect.value;
            doctorSelect.innerHTML = '<option value="" disabled selected>Select Physician</option>';
            
            if (doctorRoster[selectedDept]) {
                doctorRoster[selectedDept].forEach((doc, idx) => {
                    const opt = document.createElement('option');
                    opt.value = doc.name;
                    opt.innerText = doc.name;
                    doctorSelect.appendChild(opt);
                });
                doctorSelect.disabled = false;
            } else {
                doctorSelect.disabled = true;
                apptDateInput.disabled = true;
                resetTimeSlots("Select a department first");
            }
        });
    }

    // Enable date picker when doctor is selected
    if (doctorSelect) {
        doctorSelect.addEventListener('change', () => {
            apptDateInput.disabled = false;
            resetTimeSlots("Choose a date preference below to load available slots");
        });
    }

    // Render slots when date is configured
    if (apptDateInput) {
        apptDateInput.addEventListener('change', () => {
            loadDoctorSlots();
        });
    }

    const resetTimeSlots = (msg) => {
        timeSlotsGrid.innerHTML = `<div class="time-placeholder-msg">${msg}</div>`;
    };

    const loadDoctorSlots = () => {
        const selectedDept = deptSelect.value;
        const selectedDocName = doctorSelect.value;
        
        if (!selectedDept || !selectedDocName) return;
        
        const doctorObj = doctorRoster[selectedDept].find(d => d.name === selectedDocName);
        
        if (doctorObj) {
            timeSlotsGrid.innerHTML = '';
            
            doctorObj.slots.forEach((slot, idx) => {
                const label = document.createElement('label');
                label.innerHTML = `
                    <input type="radio" name="timeSlot" class="time-slot-radio" value="${slot}" required>
                    <span class="time-slot-btn">${slot}</span>
                `;
                timeSlotsGrid.appendChild(label);
            });
        } else {
            resetTimeSlots("No active slots available for selected doctor");
        }
    };

    // Auto-fill forms when Expert Appointment button is triggered
    const expertTriggers = document.querySelectorAll('.expert-booking-trigger');
    expertTriggers.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetDept = btn.getAttribute('data-dept');
            const targetDoc = btn.getAttribute('data-doctor');
            
            if (deptSelect) {
                deptSelect.value = targetDept;
                // Dispatch manual change trigger
                deptSelect.dispatchEvent(new Event('change'));
            }
            if (doctorSelect) {
                doctorSelect.value = targetDoc;
                doctorSelect.dispatchEvent(new Event('change'));
            }
            
            // Auto smooth scroll to form section
            lenis.scrollTo('#booking');
        });
    });


    // --- INTAKE FORM SUBMISSION INTERACTIVE POPUP ---
    const appointmentForm = document.getElementById('appointmentForm');
    const successCard = document.getElementById('bookingSuccessCard');
    const resetBookingBtn = document.getElementById('resetBookingFormBtn');
    
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submitBookingBtn');
            const originalBtnText = submitBtn.innerHTML;
            
            // Display loading state mockup
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <i data-lucide="loader" class="animate-spin"></i>
                <span>Encrypting & Securing...</span>
            `;
            lucide.createIcons();
            
            setTimeout(() => {
                // Populate success card fields
                document.getElementById('summaryDoc').innerText = doctorSelect.value;
                document.getElementById('summaryDept').innerText = deptSelect.value;
                
                const timeRadio = document.querySelector('input[name="timeSlot"]:checked');
                const timeVal = timeRadio ? timeRadio.value : 'N/A';
                document.getElementById('summaryTime').innerText = `${apptDateInput.value} at ${timeVal}`;
                
                // Generate randomized booking ID
                const randId = 'MS-' + Math.floor(100000 + Math.random() * 900000).toString(16).toUpperCase();
                document.getElementById('summaryId').innerText = randId;
                
                // Transition to success card
                successCard.classList.add('active');
                
                // Reset submit button state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                lucide.createIcons();
            }, 1500); // 1.5s clinical network simulation delay
        });
    }

    if (resetBookingBtn) {
        resetBookingBtn.addEventListener('click', () => {
            if (appointmentForm) {
                appointmentForm.reset();
                doctorSelect.disabled = true;
                apptDateInput.disabled = true;
                resetTimeSlots("Select a department first");
            }
            successCard.classList.remove('active');
        });
    }


    // --- INTERACTIVE MAP CAMPUS SELECTION ---
    const mapBuildings = document.querySelectorAll('.map-building');
    const mapCardTitle = document.querySelector('.map-overlay-card h4');
    const mapCardDesc = document.querySelector('.map-overlay-card p');

    // Building information dictionary
    const campusDetails = {
        'Diagnostic Labs': 'Equipped with the high field 3T MRI arrays, CT scan platforms, and digital diagnostic centers.',
        'North Surgery Tower': 'Houses 15 hybrid operating theatres, DaVinci robotic surgical setups, and anesthesiology units.',
        'MEDISPHERE MAIN': 'Central patient admitting deck, outpatient consulting clinics, emergency reception, and ICU suites.',
        '24/7 Trauma Center': 'Shock trauma critical wards, ambulance terminals, and emergency helipad access points.',
        'Specialist Wing': 'Cardiac clinical recovery beds, advanced neuroscience clinics, rehabilitation gymnasiums, and pediatric care.'
    };

    mapBuildings.forEach(building => {
        building.addEventListener('click', () => {
            // Remove active classes
            mapBuildings.forEach(b => b.classList.remove('active'));
            
            // Add active class
            building.classList.add('active');
            
            // Extract title and text
            const title = building.querySelector('text').textContent;
            const desc = campusDetails[title] || 'Medisphere Multi-Specialty Hospital campus building.';
            
            // Animate card description updates
            gsap.to('.map-overlay-card', {
                opacity: 0,
                y: -5,
                duration: 0.15,
                onComplete: () => {
                    mapCardTitle.innerText = title.toUpperCase();
                    mapCardDesc.innerText = desc;
                    gsap.to('.map-overlay-card', { opacity: 1, y: 0, duration: 0.25 });
                }
            });
        });
    });

});
