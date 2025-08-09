// Location and postcode checking functionality for PestGuard Pro website
// Handles Australian postcode validation and service area checking

class LocationChecker {
    constructor() {
        this.serviceAreas = this.initializeServiceAreas();
        this.init();
    }
    
    init() {
        this.setupPostcodeChecker();
        this.setupLocationFilters();
    }
    
    // Define service areas with postcodes
    initializeServiceAreas() {
        return {
            'eastern-suburbs': {
                name: 'Eastern Suburbs',
                postcodes: [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2190, 2203, 2204, 2205, 2206, 2207, 2208, 2209, 2210, 2211, 2212, 2213, 2214, 2215, 2216, 2217, 2218, 2219, 2220, 2221, 2222, 2223, 2224, 2225, 2226, 2227, 2230, 2231, 2232, 2233, 2234],
                region: 'east',
                nextAvailable: 'Tomorrow'
            },
            'north-shore': {
                name: 'North Shore',
                postcodes: [2060, 2061, 2062, 2063, 2064, 2065, 2066, 2067, 2068, 2069, 2070, 2071, 2072, 2073, 2074, 2075, 2076, 2077, 2085, 2086, 2087, 2088, 2089, 2090, 2092, 2093, 2094, 2095, 2096, 2097, 2099],
                region: 'north',
                nextAvailable: 'Today'
            },
            'inner-west': {
                name: 'Inner West',
                postcodes: [2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050, 2051, 2052, 2053, 2054, 2055, 2056, 2057, 2058, 2137, 2138, 2139, 2140, 2141, 2142, 2143, 2144, 2145, 2146, 2147, 2148],
                region: 'west',
                nextAvailable: 'Tomorrow'
            },
            'western-sydney': {
                name: 'Western Sydney',
                postcodes: [2150, 2151, 2152, 2153, 2154, 2155, 2156, 2157, 2158, 2159, 2160, 2161, 2162, 2163, 2164, 2165, 2166, 2167, 2168, 2170, 2171, 2172, 2173, 2174, 2175, 2176, 2177, 2178, 2179, 2180, 2181, 2182, 2183, 2184, 2185, 2186, 2187, 2188, 2189, 2193, 2194, 2195, 2196, 2197, 2198, 2199, 2745, 2746, 2747, 2748, 2749, 2750, 2751, 2752, 2753, 2754, 2755, 2756, 2757, 2758, 2759, 2760, 2761, 2762, 2763, 2764, 2765, 2766, 2767, 2768, 2769, 2770, 2773, 2774, 2775, 2776, 2777, 2778, 2779, 2780, 2781, 2782, 2783, 2784, 2785, 2786, 2787],
                region: 'west',
                nextAvailable: 'Today'
            },
            'northern-beaches': {
                name: 'Northern Beaches',
                postcodes: [2097, 2099, 2100, 2101, 2102, 2103, 2104, 2105, 2106, 2107, 2108, 2110, 2111, 2112],
                region: 'north',
                nextAvailable: 'Wednesday'
            },
            'southern-sydney': {
                name: 'Southern Sydney',
                postcodes: [2220, 2221, 2222, 2223, 2224, 2225, 2226, 2227, 2228, 2229, 2230, 2231, 2232, 2233, 2234, 2235, 2236, 2237, 2238, 2500, 2502, 2503, 2504, 2505, 2506, 2508, 2515, 2516, 2517, 2518, 2519, 2520, 2521, 2522, 2525, 2526, 2527, 2528, 2529, 2530, 2533, 2534, 2535, 2536, 2537, 2538, 2539, 2540, 2541, 2555, 2556, 2557, 2558, 2559, 2560, 2563, 2564, 2565, 2566, 2567, 2568, 2569, 2570, 2571, 2572, 2573, 2574, 2575, 2576, 2577, 2578, 2579, 2580, 2745],
                region: 'south',
                nextAvailable: 'Tomorrow'
            },
            'cbd-city-fringe': {
                name: 'CBD & City Fringe',
                postcodes: [2000, 2001, 2007, 2008, 2009, 2010, 2011, 2015, 2016, 2017, 2018, 2019, 2020, 2037, 2038, 2041, 2042, 2050, 2015],
                region: 'east',
                nextAvailable: 'Today'
            }
        };
    }
    
    setupPostcodeChecker() {
        const form = document.getElementById('postcode-form');
        const input = document.getElementById('postcode-input');
        const result = document.getElementById('postcode-result');
        
        if (!form || !input || !result) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.checkPostcode(input.value.trim(), result);
        });
        
        // Also check on input change (after user stops typing)
        let timeoutId;
        input.addEventListener('input', () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const postcode = input.value.trim();
                if (postcode.length === 4) {
                    this.checkPostcode(postcode, result);
                } else {
                    result.textContent = '';
                    result.className = 'postcode-result';
                }
            }, 500);
        });
        
        // Format postcode input
        input.addEventListener('input', function() {
            this.value = this.value.replace(/\D/g, '').substring(0, 4);
        });
    }
    
    checkPostcode(postcodeStr, resultElement) {
        const postcode = parseInt(postcodeStr);
        
        // Validate postcode format
        if (!postcodeStr || postcodeStr.length !== 4 || isNaN(postcode)) {
            this.showPostcodeResult(resultElement, 'Please enter a valid 4-digit postcode', 'error');
            return;
        }
        
        // Check if postcode is in service area
        const serviceArea = this.findServiceArea(postcode);
        
        if (serviceArea) {
            const message = `Great news! We service ${postcodeStr}. Next available appointment: ${serviceArea.nextAvailable}`;
            this.showPostcodeResult(resultElement, message, 'success');
            
            // Show suggested location card
            this.highlightLocationCard(serviceArea);
            
            // Track successful postcode check
            if (typeof trackEvent !== 'undefined') {
                trackEvent('postcode-check', 'success', postcodeStr);
            }
        } else {
            const message = 'Sorry, we don\'t currently service this postcode. Please call us to discuss options in your area.';
            this.showPostcodeResult(resultElement, message, 'error');
            
            // Track unsuccessful postcode check
            if (typeof trackEvent !== 'undefined') {
                trackEvent('postcode-check', 'not-serviced', postcodeStr);
            }
        }
    }
    
    findServiceArea(postcode) {
        for (const [key, area] of Object.entries(this.serviceAreas)) {
            if (area.postcodes.includes(postcode)) {
                return { ...area, key };
            }
        }
        return null;
    }
    
    showPostcodeResult(element, message, type) {
        element.textContent = message;
        element.className = `postcode-result ${type}`;
        
        // Announce to screen readers
        element.setAttribute('aria-live', 'polite');
        
        // Auto-hide after 10 seconds if it's an error
        if (type === 'error') {
            setTimeout(() => {
                if (element.classList.contains('error')) {
                    element.textContent = '';
                    element.className = 'postcode-result';
                }
            }, 10000);
        }
    }
    
    highlightLocationCard(serviceArea) {
        // Remove previous highlights
        const allCards = document.querySelectorAll('.location-card');
        allCards.forEach(card => {
            card.classList.remove('highlighted');
        });
        
        // Find and highlight the matching card
        const matchingCard = Array.from(allCards).find(card => {
            const cardTitle = card.querySelector('h3').textContent;
            return cardTitle === serviceArea.name;
        });
        
        if (matchingCard) {
            matchingCard.classList.add('highlighted');
            
            // Scroll to the card
            setTimeout(() => {
                matchingCard.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }, 500);
            
            // Remove highlight after 5 seconds
            setTimeout(() => {
                matchingCard.classList.remove('highlighted');
            }, 5000);
        }
    }
    
    setupLocationFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const locationCards = document.querySelectorAll('.location-card');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');
                this.filterLocations(filter, filterButtons, locationCards);
                
                // Track filter usage
                if (typeof trackEvent !== 'undefined') {
                    trackEvent('location-filter', 'click', filter);
                }
            });
        });
    }
    
    filterLocations(filter, buttons, cards) {
        // Update active button
        buttons.forEach(btn => btn.classList.remove('active'));
        const activeButton = Array.from(buttons).find(btn => btn.getAttribute('data-filter') === filter);
        if (activeButton) {
            activeButton.classList.add('active');
        }
        
        // Filter cards with animation
        cards.forEach((card, index) => {
            const region = card.getAttribute('data-region');
            const shouldShow = filter === 'all' || region === filter;
            
            if (shouldShow) {
                card.classList.remove('hidden');
                card.style.display = 'block';
                
                // Stagger animation
                setTimeout(() => {
                    card.classList.add('fade-in');
                }, index * 50);
            } else {
                card.classList.add('hidden');
                card.classList.remove('fade-in');
                setTimeout(() => {
                    card.style.display = 'none';
                }, 200);
            }
        });
    }
    
    // Get service area information for a postcode
    getServiceInfo(postcode) {
        const serviceArea = this.findServiceArea(parseInt(postcode));
        if (serviceArea) {
            return {
                serviceable: true,
                area: serviceArea.name,
                nextAvailable: serviceArea.nextAvailable,
                region: serviceArea.region
            };
        }
        return {
            serviceable: false,
            area: null,
            nextAvailable: null,
            region: null
        };
    }
    
    // Get all postcodes for a specific region
    getPostcodesByRegion(region) {
        const postcodes = [];
        
        for (const area of Object.values(this.serviceAreas)) {
            if (area.region === region) {
                postcodes.push(...area.postcodes);
            }
        }
        
        return [...new Set(postcodes)].sort((a, b) => a - b);
    }
    
    // Check if a location is within service area
    isServiceable(postcode) {
        return this.findServiceArea(parseInt(postcode)) !== null;
    }
    
    // Get the nearest service area for a postcode
    getNearestServiceArea(postcode) {
        const targetPostcode = parseInt(postcode);
        let nearestArea = null;
        let minDistance = Infinity;
        
        for (const [key, area] of Object.entries(this.serviceAreas)) {
            for (const areaPostcode of area.postcodes) {
                const distance = Math.abs(targetPostcode - areaPostcode);
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestArea = { ...area, key, distance };
                }
            }
        }
        
        return nearestArea;
    }
}

// Add CSS for highlighting location cards
const style = document.createElement('style');
style.textContent = `
    .location-card.highlighted {
        border: 2px solid var(--color-primary);
        box-shadow: 0 0 20px rgba(37, 99, 235, 0.3);
        transform: scale(1.02);
        transition: all 0.3s ease;
    }
    
    .postcode-result.success {
        background: var(--color-success);
        color: white;
        padding: var(--space-4);
        border-radius: var(--radius-lg);
        font-weight: var(--font-weight-medium);
    }
    
    .postcode-result.error {
        background: var(--color-error);
        color: white;
        padding: var(--space-4);
        border-radius: var(--radius-lg);
        font-weight: var(--font-weight-medium);
    }
    
    .location-card.fade-in {
        animation: fadeInScale 0.5s ease forwards;
    }
    
    @keyframes fadeInScale {
        from {
            opacity: 0;
            transform: scale(0.95);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);

// Initialize location checker when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const locationChecker = new LocationChecker();
    
    // Make location checker available globally for other scripts
    window.locationChecker = locationChecker;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocationChecker;
}
