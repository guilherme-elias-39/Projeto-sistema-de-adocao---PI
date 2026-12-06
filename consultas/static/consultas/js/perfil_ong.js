document.addEventListener("DOMContentLoaded", function () {
    const tabs = document.querySelectorAll(".tab");
    const animalsPanel = document.getElementById("tab-animais");
    const aboutPanel = document.getElementById("tab-sobre");

    if (!tabs.length || !animalsPanel || !aboutPanel) {
        return;
    }

    
    function activateTab(selectedTab, moveFocus = false) {
        const showAnimals = selectedTab.dataset.tab === "animais";

        animalsPanel.hidden = !showAnimals;
        aboutPanel.hidden = showAnimals;

        tabs.forEach(function (tab) {
            const isSelected = tab === selectedTab;

            tab.classList.toggle("active", isSelected);

            tab.setAttribute(
                "aria-selected",
                String(isSelected)
            );

            tab.setAttribute(
                "tabindex",
                isSelected ? "0" : "-1"
            );
        });

        if (moveFocus) {
            selectedTab.focus();
        }
    }

    const initialTab =
        document.querySelector('.tab[data-tab="animais"]') || tabs[0];

    activateTab(initialTab);

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {
            activateTab(tab);
        });

        tab.addEventListener("keydown", function (event) {
            const isRightArrow = event.key === "ArrowRight";
            const isLeftArrow = event.key === "ArrowLeft";

            if (!isRightArrow && !isLeftArrow) {
                return;
            }

            event.preventDefault();

            const tabList = Array.from(tabs);
            const currentIndex = tabList.indexOf(tab);

            const direction = isRightArrow ? 1 : -1;

            const nextIndex =
                (currentIndex + direction + tabList.length) %
                tabList.length;

            activateTab(tabList[nextIndex], true);
        });
    });
});