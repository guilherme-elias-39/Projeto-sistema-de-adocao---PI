
document.addEventListener("DOMContentLoaded", () => {
    const mainImage = document.getElementById("main-animal-image");

    if (!mainImage) {
        return;
    }

    mainImage.addEventListener("error", () => {
        const placeholderUrl = "/static/core/img/pet-placeholder.png";
        if (mainImage.dataset.fallbackApplied === "true") {
            return;
        }

        mainImage.dataset.fallbackApplied = "true";
        mainImage.src = placeholderUrl;
        mainImage.alt = "Imagem do animal não disponível";
    });
});