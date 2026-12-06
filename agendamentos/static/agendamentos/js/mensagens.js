document.addEventListener("DOMContentLoaded", () => {
    
    const workspace = document.querySelector(".messages-workspace");
    const conversationList = document.getElementById("conversation-list");
    const conversationItems = [...document.querySelectorAll(".conversation-item")];

    const searchInput = document.getElementById("conversation-filter");
    const clearSearchButton = document.getElementById("clear-search");
    const filterButtons = [...document.querySelectorAll(".filter-button[data-filter]")];

    const chatName = document.getElementById("chat-name");
    const chatAvatar = document.getElementById("chat-avatar");
    const chatMessages = document.getElementById("chat-messages");

    const messageForm = document.getElementById("message-form");
    const messageInput = document.getElementById("message-input");

    const emptyState = document.getElementById("no-conversations");
    const conversationTotal = document.getElementById("conversation-total");
    const unreadTotal = document.getElementById("unread-total");
    const mobileBackButton = document.getElementById("mobile-back");

    
    if (
        !workspace ||
        !conversationList ||
        !searchInput ||
        !chatName ||
        !chatAvatar ||
        !chatMessages ||
        !messageForm ||
        !messageInput ||
        !conversationTotal ||
        !unreadTotal
    ) {
        return;
    }

    let activeConversationId = "null";
    let activeFilter = "all";


    


    const itemsById = new Map(
        conversationItems.map((item) => [item.dataset.conversation, item])
    );


    const conversations = {};

    conversationItems.forEach((item) => {

        const id = item.dataset.conversation;
        const image = item.querySelector(".conversation-avatar img");

        conversations[id] = {
            name: item.dataset.name,
            unread: 0,
            messages: [],
            photo: image?.getAttribute("src") ?? ""
        };

    });

    function getCurrentTime() {
        return new Intl.DateTimeFormat("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        }).format(new Date());
    }

    function getLastMessage(conversation) {
        return conversation.messages.at(-1);
    }

    function updateCounters() {
        const visibleCount = conversationItems.filter((item) => !item.hidden).length;
        const unreadCount = Object.values(conversations).reduce(
            (total, conversation) => total + conversation.unread,
            0
        );

        conversationTotal.textContent =
            `${visibleCount} ${visibleCount === 1 ? "conversa" : "conversas"}`;

        unreadTotal.textContent =
            `${unreadCount} ${unreadCount === 1 ? "nova" : "novas"}`;

        unreadTotal.hidden = unreadCount === 0;
    }

    function updateUnreadBadge(id) {
        const item = itemsById.get(id);
        const conversation = conversations[id];

        if (!item || !conversation) return;

        item.dataset.unread = String(conversation.unread > 0);

        let badge = item.querySelector(".unread-badge");

        if (conversation.unread === 0) {
            badge?.remove();
            return;
        }

        if (!badge) {
            badge = document.createElement("span");
            badge.className = "unread-badge";
            item.appendChild(badge);
        }

        badge.textContent = conversation.unread;
        badge.setAttribute(
            "aria-label",
            `${conversation.unread} ${
                conversation.unread === 1
                    ? "mensagem não lida"
                    : "mensagens não lidas"
            }`
        );
    }

    function updateConversationPreview(id, message, time) {
        const item = itemsById.get(id);
        if (!item) return;

        const preview = item.querySelector(".conversation-preview");
        const timeElement = item.querySelector(".conversation-topline time");

        if (preview) preview.textContent = message;
        if (timeElement) timeElement.textContent = time;
    }

    function createMessageElement(message) {
        const article = document.createElement("article");
        article.className = `message ${message.sent ? "sent" : "received"}`;

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        const paragraph = document.createElement("p");
        paragraph.textContent = message.text;

        const time = document.createElement("time");
        time.textContent = message.time;

        bubble.append(paragraph, time);

        if (message.sent) {
            const status = document.createElement("span");
            status.className = "message-status";
            status.textContent = "✓✓";
            status.setAttribute("aria-label", "Enviada");
            bubble.appendChild(status);
        }

        article.appendChild(bubble);
        return article;
    }

    function renderMessages(id) {
        const conversation = conversations[id];
        if (!conversation) return;

        const divider = document.createElement("div");
        divider.className = "chat-date-divider";

        const label = document.createElement("span");
        label.textContent = "Histórico da conversa";
        divider.appendChild(label);

        const messageElements = conversation.messages.map(createMessageElement);
        chatMessages.replaceChildren(divider, ...messageElements);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function selectConversation(id, focusInput = true) {
        const conversation = conversations[id];
        if (!conversation) return;

        activeConversationId = id;

        conversationItems.forEach((item) => {
            const selected = item.dataset.conversation === id;
            item.classList.toggle("active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        chatName.textContent = conversation.name;

        const avatarImage = chatAvatar.querySelector("img");
        if (avatarImage && conversation.photo) {
            avatarImage.src = conversation.photo;
            avatarImage.alt = "";
        }

        conversation.unread = 0;
        updateUnreadBadge(id);
        updateCounters();
        renderMessages(id);

        workspace.classList.add("chat-open");

        if (focusInput) {
            messageInput.focus({ preventScroll: true });
        }
    }

    function filterConversations() {
        const searchTerm = searchInput.value.trim().toLocaleLowerCase("pt-BR");
        let visibleCount = 0;

        conversationItems.forEach((item) => {
            const conversation = conversations[item.dataset.conversation];

            if (!conversation) {
                item.hidden = true;
                return;
            }

            const lastMessage = getLastMessage(conversation);
            const searchableText =
                `${conversation.name} ${lastMessage?.text ?? ""}`.toLocaleLowerCase("pt-BR");

            const matchesSearch = searchableText.includes(searchTerm);
            const matchesFilter =
                activeFilter === "all" || conversation.unread > 0;

            item.hidden = !(matchesSearch && matchesFilter);

            if (!item.hidden) visibleCount++;
        });

        if (emptyState) emptyState.hidden = visibleCount > 0;
        if (clearSearchButton) clearSearchButton.hidden = !searchInput.value;

        updateCounters();
    }

    function sendMessage() {
        const text = messageInput.value.trim();
        if (!text) {
            messageInput.focus();
            return;
        }

        const conversation = conversations[activeConversationId];
        if (!conversation) return;

        const time = getCurrentTime();
        const message = { text, time, sent: true };

        conversation.messages.push(message);
        chatMessages.appendChild(createMessageElement(message));
        chatMessages.scrollTop = chatMessages.scrollHeight;

        updateConversationPreview(activeConversationId, text, time);

        const currentItem = itemsById.get(activeConversationId);
        if (currentItem) conversationList.prepend(currentItem);

        messageInput.value = "";
        messageInput.style.height = "auto";

        filterConversations();
        messageInput.focus();
    }


    conversationItems.forEach((item) => {
        item.addEventListener("click", () => {
            selectConversation(item.dataset.conversation);
        });
    });

    searchInput.addEventListener("input", filterConversations);

    clearSearchButton?.addEventListener("click", () => {
        searchInput.value = "";
        filterConversations();
        searchInput.focus();
    });


    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter;

            filterButtons.forEach((filterButton) => {
                const selected = filterButton === button;
                filterButton.classList.toggle("active", selected);
                filterButton.setAttribute("aria-pressed", String(selected));
            });

            filterConversations();
        });
    });


    messageForm.addEventListener("submit", (event) => {
        event.preventDefault();
        sendMessage();
    });


    messageInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            messageForm.requestSubmit();
        }
    });


    messageInput.addEventListener("input", () => {
        messageInput.style.height = "auto";
        messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
    });


    mobileBackButton?.addEventListener("click", () => {
        workspace.classList.remove("chat-open");
    });


    conversationItems.forEach((item) => {
        updateUnreadBadge(item.dataset.conversation);
    });

    filterConversations();

    const parametros = new URLSearchParams(window.location.search);
    const ongId = parametros.get("ong");

    const conversaDaOng = conversationItems.find(
        item => item.dataset.instituicao === ongId
    );

    const primeiraConversa = conversationItems[0];

    if (conversaDaOng) {

        selectConversation(
            conversaDaOng.dataset.conversation,
            false
        );

    } else if (primeiraConversa) {

        selectConversation(
            primeiraConversa.dataset.conversation,
            false
        );

    }
});


if (ongId) {
    const conversa = document.querySelector(
        `[data-conversation="${ongId}"]`
    );

    if (conversa) {
        conversa.click();
    }
}