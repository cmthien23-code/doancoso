// Modal open/close logic
function openModal(id) {
  document.getElementById(id).classList.add("active");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("active");
}
// Đóng modal khi click ra ngoài nội dung
window.addEventListener("click", function (e) {
  document.querySelectorAll(".modal.active").forEach(function (modal) {
    if (e.target === modal) {
      modal.classList.remove("active");
    }
  });
});

function selectDonation(amount) {
  // trước đây mở modal; giờ tạo card quyên góp dạng tiền
  createDonationCard("money", amount);
}

function updateTreeCount(inputId, displayId) {
  // Hỗ trợ cả cuộc gọi cũ (không có tham số) và mới
  var inputEl, displayEl;
  if (inputId && displayId) {
    inputEl = document.getElementById(inputId);
    displayEl = document.getElementById(displayId);
  } else {
    inputEl = document.getElementById("donate-amount");
    displayEl = document.getElementById("tree-count-display");
  }
  if (!inputEl || !displayEl) return;
  var amount = parseInt(inputEl.value, 10);
  var treeCount = 0;
  if (!isNaN(amount) && amount > 0) {
    treeCount = Math.floor(amount / 25000);
  }
  displayEl.textContent = treeCount + " cây";
}

// Tạo card quyên góp động từ template
function createDonationCard(type, amount) {
  var tpl = document.getElementById("donation-template");
  if (!tpl) return;
  var cloneWrapper = tpl.firstElementChild.cloneNode(true); // .created-card
  var createdCard = cloneWrapper;
  // gán type
  createdCard.setAttribute("data-type", type || "money");
  createdCard.classList.add("compact");

  // title và hiển thị theo type
  var titleEl = createdCard.querySelector(".created-title");
  // chèn icon nhỏ trước title dựa theo type
  var iconMap = {
    money: "fa-money-bill-wave",
    tree: "fa-seedling",
    supplies: "fa-box-open",
    volunteer: "fa-hands-helping"
  };
  var iconClass = iconMap[type] || "fa-gift";
  var iconEl = document.createElement("i");
  iconEl.className = "fas " + iconClass + " created-type-icon";
  iconEl.style.marginRight = "8px";
  iconEl.style.color = "#16a34a";
  iconEl.style.fontSize = "16px";
  // chèn icon vào header, trước title
  var header = createdCard.querySelector(".created-card-header");
  if (header) header.insertBefore(iconEl, titleEl);

  var amountGroup = createdCard.querySelector(".created-amount-group");
  var amountInput = createdCard.querySelector(".created-amount-input");
  var treeGroup = createdCard.querySelector(".created-tree-group");
  var treeDisplay = createdCard.querySelector(".created-tree-display");
  var genericGroup = createdCard.querySelector(".created-generic-group");
  var genericLabel = createdCard.querySelector(".created-generic-label");
  var genericInput = createdCard.querySelector(".created-generic-input");

  if (type === "money") {
    // chỉ hiển thị các trường cần thiết: STK người gửi, Ngân hàng người gửi, Thông tin nơi nhận
    titleEl.textContent = "Quyên góp tiền";
    // ẩn các trường không cần thiết
    if (amountGroup) amountGroup.style.display = "none";
    if (treeGroup) treeGroup.style.display = "none";
    if (genericGroup) genericGroup.style.display = "none";
    // hiện thông tin chuyển khoản người gửi và recipient
    var transferGroup = createdCard.querySelector(".payment-transfer-group");
    var recipientInfo = createdCard.querySelector(".created-recipient-info");
    var personGroup = createdCard.querySelector(".created-person-group");
    if (transferGroup) transferGroup.style.display = "block";
    if (recipientInfo) recipientInfo.style.display = "block";
    if (personGroup) personGroup.style.display = "none";
    // không cần xử lý số tiền/ số cây trên card tiền theo yêu cầu
    if (amountInput) amountInput.value = "";
    // bắt sự kiện cho select ngân hàng -> hiện input "other" nếu chọn Other
    var bankSelect = createdCard.querySelector(".created-sender-bank-select");
    var bankOther = createdCard.querySelector(".created-sender-bank-other");
    if (bankSelect) {
      bankSelect.addEventListener("change", function () {
        if (bankSelect.value === "Other") {
          if (bankOther) bankOther.style.display = "block";
        } else {
          if (bankOther) {
            bankOther.style.display = "none";
            bankOther.value = "";
          }
        }
      });
    }
  } else if (type === "tree") {
    titleEl.textContent = "Quyên góp cây giống";
    amountGroup.style.display = "none";
    treeGroup.style.display = "none";
    genericGroup.style.display = "block";
    genericLabel.textContent = "Loại cây giống:";
    genericInput.placeholder = "Ví dụ: Cây sao, cây bằng lăng...";
  } else if (type === "supplies") {
    titleEl.textContent = "Quyên góp vật tư";
    amountGroup.style.display = "none";
    treeGroup.style.display = "none";
    genericGroup.style.display = "block";
    genericLabel.textContent = "Loại vật tư:";
    genericInput.placeholder = "Ví dụ: Đất, phân, xẻng...";
  } else if (type === "volunteer") {
    titleEl.textContent = "Đăng ký tình nguyện";
    amountGroup.style.display = "none";
    treeGroup.style.display = "none";
    genericGroup.style.display = "block";
    genericLabel.textContent = "Thời gian tham gia:";
    genericInput.placeholder = "Ví dụ: Sáng CN, chiều T7...";
  } else {
    titleEl.textContent = "Quyên góp";
  }

  // Đóng card khi click nút close
  var closeBtn = createdCard.querySelector(".created-close");
  closeBtn.addEventListener("click", function () {
    createdCard.remove();
  });

  // Xử lý submit form của card
  var form = createdCard.querySelector(".created-form");
  var submitBtn = createdCard.querySelector(".created-submit");
  var thank = createdCard.querySelector(".created-thank");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    // nếu money: validate STK + ngân hàng người gửi
    if (createdCard.getAttribute("data-type") === "money") {
      var sacc = createdCard.querySelector(".created-sender-account");
      var bankSelect = createdCard.querySelector(".created-sender-bank-select");
      var bankOther = createdCard.querySelector(".created-sender-bank-other");
      var bankValue = "";
      if (bankSelect) {
        if (bankSelect.value === "Other") {
          bankValue = bankOther ? bankOther.value.trim() : "";
        } else {
          bankValue = bankSelect.value.trim();
        }
      }
      if (!sacc || !sacc.value.trim() || !bankValue) {
        alert("Vui lòng điền Số tài khoản và chọn/nhập Ngân hàng người gửi.");
        return;
      }
      // (tuỳ chọn) thu dữ liệu để gửi hoặc lưu
      var payload = {
        type: "money",
        senderAccount: sacc.value.trim(),
        senderBank: bankValue
      };
      console.log("Submitting money donation:", payload);
    }

    // đơn giản hiển thị thông báo thành công bên trong card và nút submit disabled
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang gửi...";
    setTimeout(function () {
      submitBtn.style.display = "none";
      thank.style.display = "block";
      showSuccess("Cảm ơn bạn đã quyên góp!");
    }, 800);
  });

  // chèn vào container hiển thị
  var container = document.getElementById("created-donations");
  if (container) {
    // thêm animation ngắn rồi prepend
    createdCard.classList.add("enter");
    container.prepend(createdCard); // phần tử mới sẽ nằm bên trái
    // trigger enter -> enter-active để animate
    setTimeout(function () {
      createdCard.classList.remove("enter");
      createdCard.classList.add("enter-active");
    }, 20);
  }
}

// Hiển thị thông báo success (dùng element có sẵn)
function showSuccess(text) {
  var msg = document.getElementById("success-message");
  var txt = document.getElementById("success-text");
  if (!msg) return;
  if (txt && text) txt.textContent = text;
  msg.classList.add("show");
  setTimeout(function () {
    msg.classList.remove("show");
  }, 3000);
}

function toggleUserMenu() {
  var menu = document.querySelector(".user-menu");
  if (menu.classList.contains("open")) {
    menu.classList.remove("open");
  } else {
    menu.classList.add("open");
  }
}
// Đóng dropdown khi click ra ngoài
window.addEventListener("click", function (e) {
  var menu = document.querySelector(".user-menu");
  var btn = document.querySelector(".user-menu-btn");
  var dropdown = document.getElementById("user-menu-dropdown");
  if (menu && menu.classList.contains("open")) {
    if (!menu.contains(e.target)) {
      menu.classList.remove("open");
    }
  }
});
// Đóng dropdown khi click ra ngoài
window.addEventListener("click", function (e) {
  var menu = document.querySelector(".user-menu");
  var btn = document.querySelector(".user-menu-btn");
  var dropdown = document.getElementById("user-menu-dropdown");
  if (menu && menu.classList.contains("open")) {
    if (!menu.contains(e.target)) {
      menu.classList.remove("open");
    }
  }
});

// Tính đội hỗ trợ dựa trên số học sinh (cập nhật vai trò: Hậu cần, Giám sát, Tình nguyện viên, Truyền thông, Kế toán)
function calculateTeam(studentCount) {
  var s = Math.max(0, Math.floor(Number(studentCount) || 0));
  if (s === 0) return null;
  // Tỉ lệ có thể điều chỉnh theo nhu cầu
  var hauluc = Math.ceil(s / 300);        // Hậu cần: 1 người / 300 SV
  var giamSat = Math.ceil(s / 500);       // Giám sát: 1 người / 500 SV
  var tinhNguyen = Math.ceil(s / 20);     // Tình nguyện viên: 1 / 20 SV
  var truyenThong = Math.max(1, Math.ceil(s / 1000)); // Truyền thông: ~1 / 1000 SV (ít nhất 1 nếu có SV)
  var keToan = Math.max(1, Math.ceil(s / 2000));     // Kế toán: ~1 / 2000 SV (ít nhất 1 nếu có SV)
  return {
    students: s,
    hauluc: hauluc,
    giamSat: giamSat,
    tinhNguyen: tinhNguyen,
    truyenThong: truyenThong,
    keToan: keToan
  };
}

function renderTeamResults(containerEl, data) {
  if (!containerEl) return;
  if (!data) {
    containerEl.innerHTML = "<div style='color:#6b7280'>Nhập số học sinh và bấm 'Tính đội hỗ trợ'.</div>";
    return;
  }
  containerEl.innerHTML =
    "<div class='team-card' style='background:#fff;border-radius:8px;padding:10px;border:1px solid #e6f4ea;box-shadow:0 6px 14px rgba(6,95,70,0.04)'>"
    + "<div style='font-weight:600;color:#166534;margin-bottom:6px'>Đề xuất đội hỗ trợ cho " + data.students + " học sinh/sinh viên</div>"
    + "<ul style='list-style:none;padding:0;margin:0;color:#374151;font-size:0.95rem'>"
    + "<li>Hậu cần: <strong>" + data.hauluc + "</strong></li>"
    + "<li>Giám sát: <strong>" + data.giamSat + "</strong></li>"
    + "<li>Tình nguyện viên: <strong>" + data.tinhNguyen + "</strong></li>"
    + "<li>Truyền thông: <strong>" + data.truyenThong + "</strong></li>"
    + "<li>Kế toán: <strong>" + data.keToan + "</strong></li>"
    + "</ul></div>";
}

// gắn sự kiện cho nút tính
document.addEventListener("DOMContentLoaded", function () {
  var btn = document.getElementById("calc-team-btn");
  var input = document.getElementById("student-count");
  var out = document.getElementById("team-results");
  if (out) renderTeamResults(out, null);
  if (btn && input && out) {
    btn.addEventListener("click", function () {
      var n = parseInt(input.value, 10);
      var data = calculateTeam(n);
      renderTeamResults(out, data);
    });
    // hỗ trợ Enter trong input
    input.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        btn.click();
      }
    });
  }
});

// Image editor helpers: load saved image URLs, allow double-click to update.
// Usage: images with class "editable-image" and attribute data-img-key="someKey" will be managed.
// New URL is saved to localStorage under key "img:someKey".
function initEditableImages() {
  document.querySelectorAll(".editable-image").forEach(function (img) {
    var key = img.dataset.imgKey;
    if (!key) return;
    // load saved url
    var saved = localStorage.getItem("img:" + key);
    if (saved) img.src = saved;
    // double-click to change
    img.addEventListener("dblclick", function (e) {
      e.stopPropagation();
      var url = prompt("Nhập URL ảnh mới cho '" + key + "':", img.src);
      if (url && url.trim()) {
        setImageByKey(key, url.trim());
      }
    });
  });
}

// Set image by key and persist
function setImageByKey(key, url) {
  if (!key || !url) return;
  var el = document.querySelector("[data-img-key='" + key + "']");
  if (el) el.src = url;
  try {
    localStorage.setItem("img:" + key, url);
  } catch (e) {
    console.warn("Không thể lưu ảnh vào localStorage", e);
  }
}

// init on DOM ready (ensure existing DOMContentLoaded handlers still run)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initEditableImages);
} else {
  initEditableImages();
}
