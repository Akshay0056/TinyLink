(async function () {
  const path = window.location.pathname;
  const BASE = window.location.origin;

  // ------------ DASHBOARD ------------
  if (path === "/" || path === "") {
    const loading = document.getElementById("loading");
    const empty = document.getElementById("empty");
    const table = document.getElementById("linksTable");
    const body = document.getElementById("linksBody");
    const form = document.getElementById("createForm");
    const urlInput = document.getElementById("urlInput");
    const codeInput = document.getElementById("codeInput");
    const formMsg = document.getElementById("formMsg");

    async function load() {
      const res = await fetch("/api/links");
      const data = await res.json();

      loading.classList.add("hidden");

      if (data.length === 0) {
        empty.classList.remove("hidden");
        return;
      }

      table.classList.remove("hidden");
      body.innerHTML = "";

      data.forEach((l) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="p-2"><a href="/${l.code}" target="_blank" class="text-blue-600">${l.code}</a></td>
          <td class="p-2">${l.url}</td>
          <td class="p-2">${l.clicks}</td>
          <td class="p-2">
            <button class="copyBtn px-2 py-1 border rounded" data-code="${l.code}">Copy</button>
            <button class="delBtn ml-2 px-2 py-1 border rounded text-red-600" data-code="${l.code}">Delete</button>
            <a class="ml-2 text-blue-600" href="/code/${l.code}">Stats</a>
          </td>
        `;
        body.appendChild(tr);
      });

      // Copy
      document.querySelectorAll(".copyBtn").forEach((btn) => {
        btn.onclick = () => {
          const code = btn.dataset.code;
          navigator.clipboard.writeText(`${BASE}/${code}`);
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = "Copy"), 1000);
        };
      });

      // Delete
      document.querySelectorAll(".delBtn").forEach((btn) => {
        btn.onclick = async () => {
          await fetch(`/api/links/${btn.dataset.code}`, { method: "DELETE" });
          load();
        };
      });
    }

    form.onsubmit = async (e) => {
      e.preventDefault();

      const url = urlInput.value;
      const code = codeInput.value;

      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        formMsg.textContent = data.error;
      } else {
        formMsg.textContent = "";
        urlInput.value = "";
        codeInput.value = "";
        load();
      }
    };

    load();
    return;
  }

  // ------------ STATS PAGE ------------
  const match = path.match(/^\/code\/([A-Za-z0-9]{6,8})$/);
  if (!match) return;

  const code = match[1];

  const loading = document.getElementById("loading");
  const stats = document.getElementById("stats");
  const error = document.getElementById("error");

  const res = await fetch(`/api/links/${code}`);

  if (!res.ok) {
    loading.classList.add("hidden");
    error.classList.remove("hidden");
    error.textContent = "Link not found";
    return;
  }

  const l = await res.json();

  loading.classList.add("hidden");
  stats.classList.remove("hidden");

  document.getElementById("sCode").textContent = l.code;
  document.getElementById("sUrl").textContent = l.url;
  document.getElementById("sUrl").href = l.url;
  document.getElementById("sClicks").textContent = l.clicks;
  document.getElementById("sCreated").textContent = l.created_at;
  document.getElementById("sLast").textContent = l.last_clicked || "-";

  // ------------ FIXED BUTTON ACTIONS ------------

  // 🔵 OPEN LINK
  document.getElementById("openBtn").onclick = () => {
    window.location.href = `/${l.code}`;
  };

  // 🟡 COPY URL
  document.getElementById("copyBtn").onclick = () => {
    navigator.clipboard.writeText(`${BASE}/${l.code}`);
    alert("Copied!");
  };

  // 🔴 DELETE LINK
  document.getElementById("deleteBtn").onclick = async () => {
    await fetch(`/api/links/${l.code}`, { method: "DELETE" });
    window.location.href = "/";
  };
})();
