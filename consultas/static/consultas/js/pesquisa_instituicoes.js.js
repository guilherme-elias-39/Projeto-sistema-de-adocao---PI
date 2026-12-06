document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("ngo-search");
    const clearButton = document.getElementById("ngo-clear");
    const resultsContainer = document.getElementById("ngo-results");
    const resultsCount = document.getElementById("ngo-count");
    const emptyMessage = document.getElementById("ngo-empty");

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
        resultsContainer.querySelectorAll(".ngo-card")
    );

    function normalizeText(text) {
        return text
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

    function filterInstitutions() {
        const searchTerm = normalizeText(searchInput.value);
        let visibleCount = 0;

        cards.forEach(function (card) {
            const cardText = normalizeText(card.textContent);
            const matches = cardText.includes(searchTerm);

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

    searchInput.addEventListener("input", filterInstitutions);

    clearButton.addEventListener("click", function () {
        searchInput.value = "";

        if (searchForm) {
            searchForm.requestSubmit();
        }
    });

    filterInstitutions();
});