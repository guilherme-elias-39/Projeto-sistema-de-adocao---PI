
document.addEventListener("DOMContentLoaded", function () {

    const tabs = document.querySelectorAll(".appointment-tab");

    const upcomingPanel = document.getElementById("panel-upcoming");
    const cancelledPanel = document.getElementById("panel-cancelled");

    if (!tabs.length || !upcomingPanel || !cancelledPanel) {
        return;
    }

    function showTab(tabName) {

        const isUpcoming = tabName === "upcoming";

        upcomingPanel.hidden = !isUpcoming;
        cancelledPanel.hidden = isUpcoming;

        tabs.forEach(function (tab) {

            const isActive = tab.dataset.tab === tabName;

            tab.classList.toggle("active", isActive);

            tab.setAttribute(
                "aria-selected",
                String(isActive)
            );

            tab.tabIndex = isActive ? 0 : -1;

        });

    }

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {
            showTab(tab.dataset.tab);
        });

        tab.addEventListener("keydown", function (event) {

            if (
                event.key === "ArrowRight" ||
                event.key === "ArrowLeft"
            ) {

                event.preventDefault();

                const currentIndex = Array.from(tabs).indexOf(tab);

                const direction = event.key === "ArrowRight" ? 1 : -1;

                const nextIndex =
                    (currentIndex + direction + tabs.length) % tabs.length;

                const nextTab = tabs[nextIndex];

                nextTab.focus();
                showTab(nextTab.dataset.tab);

            }

        });

    });

    const parametros = new URLSearchParams(window.location.search);
    const abaInicial = parametros.get("aba") === "cancelled"
    ? "cancelled"
    : "upcoming";

    showTab(abaInicial);

});
