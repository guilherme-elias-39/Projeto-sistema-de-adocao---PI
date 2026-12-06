document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("pet-search");
    const clearButton = document.getElementById("pet-clear");
    const resultsContainer = document.getElementById("animals-results");
    const resultsCount = document.getElementById("animals-count");
    const emptyMessage = document.getElementById("animals-empty");

    if (
        !searchInput ||
        !clearButton ||
        !resultsContainer ||
        !resultsCount ||
        !emptyMessage
    ) {
        return;
    }

    const searchForm = searchInput.closest("form");

    const cards = Array.from(
        resultsContainer.querySelectorAll(".result-card")
    );


    function normalizeText(text) {
        return (text || "")
            .toLocaleLowerCase("pt-BR")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    function updateCount(quantity) {
        const label = quantity === 1 ? "resultado" : "resultados";

        resultsCount.textContent = `${quantity} ${label}`;
    }


    function updateClearButton() {
        clearButton.hidden = searchInput.value.length === 0;
    }

    function filterAnimals() {
        const searchTerm = normalizeText(searchInput.value);

        let visibleCount = 0;

        cards.forEach(function (card) {
            const searchableContent = normalizeText(
                `${card.dataset.search || ""} ${card.textContent}`
            );

            const matches = searchableContent.includes(searchTerm);

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        updateCount(visibleCount);

        emptyMessage.hidden =
            cards.length === 0 || visibleCount > 0;

        updateClearButton();
    }

    searchInput.addEventListener("input", filterAnimals);


    clearButton.addEventListener("click", function () {
        searchInput.value = "";

        if (searchForm) {
            searchForm.requestSubmit();
        } else {
            filterAnimals();
            searchInput.focus();
        }
    });

    filterAnimals();
});