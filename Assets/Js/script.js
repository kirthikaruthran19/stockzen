// ================= LOCAL STORAGE =================

let products =
  JSON.parse(localStorage.getItem("products")) || [];

let editIndex = null;

let categoryChart;
let inventoryChart;



// ================= GENERATE SKU =================

function generateSKU(number) {

  return "SKU-" +
    String(number).padStart(3, "0");

}



// ================= GENERATE BARCODE =================

function generateBarcode(number) {

  return "BAR-" +
    String(number).padStart(3, "0");

}



// ================= GENERATE INVOICE =================

function generateInvoiceNumber() {

  const now = new Date();

  const year = now.getFullYear();

  const month =
    String(now.getMonth() + 1)
      .padStart(2, "0");

  const day =
    String(now.getDate())
      .padStart(2, "0");

  const invoiceCount =
    products.length + 1;

  const serial =
    String(invoiceCount)
      .padStart(4, "0");

  return `INV-${year}${month}${day}-${serial}`;

}



// ================= PRODUCT STATUS =================

function getStockStatus(quantity, expiry) {

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  let differenceDays = null;

  if (expiry) {

    const expiryDate =
      new Date(expiry);

    expiryDate.setHours(0, 0, 0, 0);

    const differenceTime =
      expiryDate - today;

    differenceDays =
      Math.ceil(
        differenceTime /
        (1000 * 60 * 60 * 24)
      );
  }



  // OUT OF STOCK

  if (quantity <= 0) {

    return "Out Of Stock";

  }



  // EXPIRED

  if (
    differenceDays !== null &&
    differenceDays < 0
  ) {

    return "Expired";

  }



  // EXPIRE SOON

  if (
    differenceDays !== null &&
    differenceDays <= 7
  ) {

    return "Expire Soon";

  }



  // LOW STOCK

  if (quantity <= 5) {

    return "Low Stock";

  }



  // AVAILABLE

  return "Available";

}



// ================= SAVE LOCAL =================

function saveToLocal() {

  products.forEach(product => {

    product.status =
      getStockStatus(
        product.quantity,
        product.expiry
      );

  });

  localStorage.setItem(
    "products",
    JSON.stringify(products)
  );

}



// ================= OPEN MODAL =================

function openProductModal() {

  document.getElementById("productModal")
    .classList.remove("hidden");

}



// ================= CLOSE MODAL =================

function closeProductModal() {

  document.getElementById("productModal")
    .classList.add("hidden");

  resetForm();

}



// ================= RESET FORM =================

function resetForm() {

  document.getElementById("name").value = "";
  document.getElementById("category").value = "";
  document.getElementById("supplier").value = "";
  document.getElementById("price").value = "";
  document.getElementById("gst").value = "";
  document.getElementById("quantity").value = "";
  document.getElementById("unit").value = "";
  document.getElementById("mfd").value = "";
  document.getElementById("expiry").value = "";

  editIndex = null;

}



// ================= ADD PRODUCT =================

function addProduct() {

  const name =
    document.getElementById("name")
      .value.trim();

  const category =
    document.getElementById("category")
      .value;

  const supplier =
    document.getElementById("supplier")
      .value;

  const price =
    Number(
      document.getElementById("price")
        .value
    );

  const gst =
    Number(
      document.getElementById("gst")
        .value
    );

  const quantity =
    Number(
      document.getElementById("quantity")
        .value
    );

  const unit =
    document.getElementById("unit")
      .value;

  const mfd =
    document.getElementById("mfd")
      .value;

  const expiry =
    document.getElementById("expiry")
      .value;



  // VALIDATION

  if (

    name === "" ||
    category === "" ||
    supplier === "" ||
    unit === "" ||
    mfd === "" ||
    expiry === "" ||
    price <= 0 ||
    gst < 0 ||
    quantity < 0

  ) {

    alert("Please fill all fields correctly");

    return;

  }



  if (!Number.isInteger(quantity)) {

    alert("Quantity must be whole number");

    return;

  }



  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const mfdDate =
    new Date(mfd);

  const expiryDate =
    new Date(expiry);

  mfdDate.setHours(0, 0, 0, 0);

  expiryDate.setHours(0, 0, 0, 0);



  if (mfdDate > today) {

    alert(
      "Manufacturing date cannot be future"
    );

    return;

  }

  if (expiryDate < today) {

    alert(
      "Expiry date cannot be previous date"
    );

    document.getElementById("expiry")
      .focus();

    return;

  }

  if (expiryDate <= mfdDate) {

    alert(
      "Expiry must be after manufacturing date"
    );

    return;

  }



  // PRODUCT OBJECT

  const product = {

    sku:
      editIndex !== null
        ? products[editIndex].sku
        : generateSKU(products.length + 1),

    barcode:
      editIndex !== null
        ? products[editIndex].barcode
        : generateBarcode(products.length + 1),

    invoice:
      editIndex !== null
        ? products[editIndex].invoice
        : generateInvoiceNumber(),

    supplier,

    name,

    category,

    price,

    gst,

    mfd,

    expiry,

    quantity,

    unit,

    status:
      getStockStatus(quantity, expiry)

  };



  if (editIndex !== null) {

    products[editIndex] = product;

    editIndex = null;

  }

  else {

    products.push(product);

  }



  saveToLocal();

  renderProducts();

  updateDashboard();

  updateNotifications();

  closeProductModal();

}



// ================= RENDER PRODUCTS =================

function renderProducts() {

  const table =
    document.getElementById("productTable");

  table.innerHTML = "";



  // UPDATE STATUS

  products.forEach(product => {

    product.status =
      getStockStatus(
        product.quantity,
        product.expiry
      );

  });



  saveToLocal();



  const search =
    document.getElementById("productSearch")
      ?.value
      .toLowerCase() || "";



  const filterGST =
    document.getElementById("filterGST")
      ?.value || "";

  const filterStatus =
    document.getElementById("filterStatus")
      ?.value || "";

  const filterPrice =
    document.getElementById("filterPrice")
      ?.value || "";

  const filterCategory =
    document.getElementById("filterCategory")
      ?.value || "";



  const filteredProducts =
    products.filter(product => {

      return (

        (

          // PRODUCT NAME

      String(product.name)
        .toLowerCase()
        .includes(search)

      ||

      // SUPPLIER

      String(product.supplier)
        .toLowerCase()
        .includes(search)

      ||

      // SKU

      String(product.sku)
        .toLowerCase()
        .includes(search)

      ||

      // INVOICE NUMBER

      String(product.invoice)
        .toLowerCase()
        .includes(search)

      ||

      // CATEGORY

      String(product.category)
        .toLowerCase()
        .includes(search)

      ||

      // BARCODE

      String(product.barcode)
        .toLowerCase()
        .includes(search)

        )

        &&

        (!filterGST ||
          product.gst == filterGST)

        &&

        (!filterStatus ||
          product.status === filterStatus)

        &&

        (!filterCategory ||
          product.category === filterCategory)

        &&

        (

          !filterPrice ||

          (
            filterPrice === "low" &&
            product.price <= 500
          )

          ||

          (
            filterPrice === "medium" &&
            product.price > 500 &&
            product.price <= 5000
          )

          ||

          (
            filterPrice === "high" &&
            product.price > 5000
          )

        )

      );

    });



  // EMPTY TABLE

  if (filteredProducts.length === 0) {

    table.innerHTML = `

      <tr>

        <td colspan="14"
          class="p-8 text-center">

          No Products Found

        </td>

      </tr>

    `;

    return;

  }



  // TABLE ROWS

  filteredProducts.forEach((product, index) => {

    table.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-4">${product.sku}</td>

        <td class="p-4">  <svg id="barcode-${index}"></svg></td>

        <td class="p-4">${product.invoice}</td>

        <td class="p-4">${product.supplier}</td>

        <td class="p-4">${product.name}</td>

        <td class="p-4">${product.category}</td>

        <td class="p-4">₹${product.price}</td>

        <td class="p-4">${product.gst}%</td>

        <td class="p-4">${product.mfd}</td>

        <td class="p-4">${product.expiry}</td>

        <td class="p-4">${product.quantity}</td>

        <td class="p-4">${product.unit}</td>

        <td class="p-4">

  <div class="flex justify-center">

    <span
      class="
        inline-flex
        items-center
        justify-center
        w-40
        h-12
        whitespace-nowrap
        rounded-full
        text-sm
        font-bold

        ${product.status === "Available"
        ? "bg-green-100 text-green-600"

        : product.status === "Low Stock"
          ? "bg-yellow-100 text-yellow-600"

          : product.status === "Expire Soon"
            ? "bg-orange-100 text-orange-600"

            : product.status === "Expired"
              ? "bg-purple-100 text-purple-600"

              : "bg-red-100 text-red-600"}
      "
    >

      ${product.status}

    </span>

  </div>

</td>

        <td class="p-4">

          <div class="flex gap-2 justify-center">

            <button
              onclick="editProduct(${index})"
              class="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg"
            >
              Edit
            </button>

            <button
              onclick="deleteProduct(${index})"
              class="bg-red-100 text-red-600 px-4 py-2 rounded-lg"
            >
              Delete
            </button>

          </div>

        </td>

      </tr>

    `;
    setTimeout(() => {

      JsBarcode(
        `#barcode-${index}`,
        product.barcode,
        {
          format: "CODE128",
          lineColor: "#000",
          width: 2,
          height: 40,
          displayValue: false
        }
      );

    }, 0);

  });

}



// ================= DASHBOARD =================

function updateDashboard() {

  // ================= TOTAL PRODUCTS =================

  document.getElementById("totalProducts")
    .innerText =
    products.length;



  // ================= TOTAL STOCK =================

  const totalStock =
    products.reduce((sum, product) => {

      return sum + product.quantity;

    }, 0);

  document.getElementById("totalStock")
    .innerText =
    totalStock;



  // ================= AVAILABLE =================

  const available =
    products.filter(product =>
      product.status === "Available"
    ).length;



  // ================= LOW STOCK =================

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;



  // ================= OUT OF STOCK =================

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;



  // ================= EXPIRE SOON =================

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;



  // ================= EXPIRED =================

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;



  // ================= UPDATE DASHBOARD =================

  document.getElementById("availableProducts")
    .innerText =
    available;

  document.getElementById("lowStock")
    .innerText =
    lowStock;

  document.getElementById("outOfStock")
    .innerText =
    outStock;

  document.getElementById("expireSoon")
    .innerText =
    expireSoon;

  document.getElementById("expiredProducts")
    .innerText =
    expired;



  // ================= UPDATE CHARTS =================

  createCharts();

}


// ================= CHARTS =================

function createCharts() {

  if (categoryChart) {
    categoryChart.destroy();
  }

  if (inventoryChart) {
    inventoryChart.destroy();
  }



  const categoryCount = {};

  products.forEach(product => {

    if (categoryCount[product.category]) {

      categoryCount[product.category]++;

    }

    else {

      categoryCount[product.category] = 1;

    }

  });



  // PIE CHART

  categoryChart = new Chart(

    document.getElementById("categoryChart"),

    {

      type: "pie",

      data: {

        labels:
          Object.keys(categoryCount),

        datasets: [{

          data:
            Object.values(categoryCount),

          backgroundColor: [

            "#3b82f6",
            "#22c55e",
            "#f59e0b",
            "#ef4444",
            "#8b5cf6"

          ]

        }]

      }

    }

  );



  // BAR CHART

  inventoryChart = new Chart(

    document.getElementById("inventoryChart"),

    {

      type: "bar",

      data: {

        labels: [

          "Available",
          "Low Stock",
          "Out Of Stock",
          "Expire Soon",
          "Expired"

        ],

        datasets: [{

          data: [

            products.filter(p =>
              p.status === "Available"
            ).length,

            products.filter(p =>
              p.status === "Low Stock"
            ).length,

            products.filter(p =>
              p.status === "Out Of Stock"
            ).length,

            products.filter(p =>
              p.status === "Expire Soon"
            ).length,

            products.filter(p =>
              p.status === "Expired"
            ).length

          ],

          backgroundColor: [

            "#22c55e",
            "#facc15",
            "#ef4444",
            "#f97316",
            "#9333ea"

          ],

          borderRadius: 10

        }]

      },

      options: {

        responsive: true,

        plugins: {

          legend: {

            display: false

          }

        }

      }

    }

  );

}



// ================= NOTIFICATIONS =================

function updateNotifications() {

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;

  document.getElementById("notificationCount")
    .innerText =
    lowStock +
    outStock +
    expireSoon +
    expired;

}



// ================= SHOW NOTIFICATIONS =================

function showNotifications() {

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;

  alert(

    `🔔 Notifications

⚠️ Low Stock : ${lowStock}

❌ Out Of Stock : ${outStock}

⏳ Expire Soon : ${expireSoon}

🚫 Expired : ${expired}`

  );

}



// ================= DELETE PRODUCT =================

function deleteProduct(index) {

  const confirmDelete =
    confirm("Delete this product?");

  if (!confirmDelete) return;

  products.splice(index, 1);

  saveToLocal();

  renderProducts();

  updateDashboard();

  updateNotifications();

}



// ================= EDIT PRODUCT =================

function editProduct(index) {

  const product =
    products[index];

  document.getElementById("name").value =
    product.name;

  document.getElementById("category").value =
    product.category;

  document.getElementById("supplier").value =
    product.supplier;

  document.getElementById("price").value =
    product.price;

  document.getElementById("gst").value =
    product.gst;

  document.getElementById("quantity").value =
    product.quantity;

  document.getElementById("unit").value =
    product.unit;

  document.getElementById("mfd").value =
    product.mfd;

  document.getElementById("expiry").value =
    product.expiry;

  editIndex = index;

  openProductModal();

}



// ================= GLOBAL SEARCH =================

document.getElementById("searchInput")
  .addEventListener("keyup", () => {

    const search =
      document.getElementById("searchInput")
        .value
        .toLowerCase();

    // SEARCH ALL SEARCHABLE ROWS
    const rows =
      document.querySelectorAll(".searchable-row");

    rows.forEach(row => {

      const text =
        row.innerText.toLowerCase();

      row.style.display =
        text.includes(search)
          ? ""
          : "none";

    });

  });



// ================= LIVE DATE & TIME =================

function updateDateTime() {

  const now = new Date();

  document.getElementById("liveDate")
    .innerText =
    now.toLocaleDateString("en-IN");

  document.getElementById("liveTime")
    .innerText =
    now.toLocaleTimeString("en-IN");

}

setInterval(updateDateTime, 1000);

updateDateTime();



// ================= EXPORT CSV =================

function exportProductsCSV() {

  if (products.length === 0) {

    alert("No products available");

    return;

  }

  let csv = [[

    "SKU",
    "Barcode",
    "Invoice",
    "Supplier",
    "Product",
    "Category",
    "Price",
    "GST",
    "MFD",
    "Expiry",
    "Quantity",
    "Unit",
    "Status"

  ]];



  products.forEach(product => {

    csv.push([

      product.sku,
      product.barcode,
      product.invoice,
      product.supplier,
      product.name,
      product.category,
      product.price,
      product.gst,
      product.mfd,
      product.expiry,
      product.quantity,
      product.unit,
      product.status

    ]);

  });



  const csvContent =
    csv.map(row => row.join(","))
      .join("\n");



  const blob =
    new Blob([csvContent], {

      type: "text/csv"

    });



  const url =
    URL.createObjectURL(blob);

  const a =
    document.createElement("a");

  a.href = url;

  a.download =
    "Products_Inventory.csv";

  a.click();

}



// ================= PAGE LOAD =================

window.onload = () => {

  renderProducts();

  updateDashboard();

  updateNotifications();

};

// ================= SPA SECTION SWITCH =================

function showSection(sectionId, button) {

  // HIDE ONLY PAGE SECTIONS
  const sections =
    document.querySelectorAll(".page-section");

  sections.forEach(section => {
    section.classList.add("hidden");
  });

  // SHOW SELECTED SECTION
  document.getElementById(sectionId)
    .classList.remove("hidden");

  // REMOVE ACTIVE STYLE
  const buttons =
    document.querySelectorAll(".sidebar-btn");

  buttons.forEach(btn => {

    btn.classList.remove(
      "bg-yellow-400",
      "text-black",
      "shadow-lg"
    );
  });

  // ADD ACTIVE STYLE
  button.classList.add(
    "bg-yellow-400",
    "text-black",
    "shadow-lg"
  );
}
// ================= REPORTS =================

function loadReports() {

  const supplierTable =
    document.getElementById("supplierReportTable");

  const lowStockTable =
    document.getElementById("lowStockReportTable");

  const expiryTable =
    document.getElementById("expiryReportTable");

  // SAFETY CHECK
  if (!supplierTable ||
      !lowStockTable ||
      !expiryTable) {

    return;

  }

  // CLEAR TABLES
  supplierTable.innerHTML = "";
  lowStockTable.innerHTML = "";
  expiryTable.innerHTML = "";

  // ================= REPORT COUNTS =================

  const suppliers =
    [...new Set(products.map(p => p.supplier))];

  document.getElementById("reportSuppliers")
    .innerText =
    suppliers.length;

  // LOW STOCK
  const lowStockProducts =
    products.filter(product =>
      product.quantity <= 5
    );

  document.getElementById("reportLowStock")
    .innerText =
    lowStockProducts.length;

  // EXPIRED
  const today = new Date();

  const expiredProducts =
    products.filter(product => {

      if (!product.expiry) return false;

      return new Date(product.expiry) < today;

    });

  document.getElementById("reportExpired")
    .innerText =
    expiredProducts.length;

  // REVENUE
  let revenue = 0;

  products.forEach(product => {

    revenue +=
      product.price * product.quantity;

  });

  document.getElementById("reportRevenue")
    .innerText =
    `₹${revenue}`;

  // ================= SUPPLIER TABLE =================

  suppliers.forEach(supplier => {

    const supplierProducts =
      products.filter(product =>
        product.supplier === supplier
      );

    const totalStock =
      supplierProducts.reduce(
        (sum, product) =>
          sum + product.quantity,
        0
      );

    supplierTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${supplier}
        </td>

        <td class="p-3">
          ${supplierProducts.length}
        </td>

        <td class="p-3">
          ${totalStock}
        </td>

      </tr>

    `;

  });

  // ================= LOW STOCK TABLE =================

  lowStockProducts.forEach(product => {

    lowStockTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.name}
        </td>

        <td class="p-3">
          ${product.quantity}
        </td>

        <td class="p-3 text-red-500 font-bold">

          Low Stock

        </td>

      </tr>

    `;

  });

  // ================= EXPIRY TABLE =================

  products.forEach(product => {

    if (!product.expiry) return;

    const expiryDate =
      new Date(product.expiry);

    let status = "Valid";

    if (expiryDate < today) {

      status = "Expired";

    }

    expiryTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.name}
        </td>

        <td class="p-3">
          ${product.expiry}
        </td>

        <td class="p-3 font-bold
          ${status === "Expired"
            ? "text-red-500"
            : "text-green-500"}">

          ${status}

        </td>

      </tr>

    `;

  });

}
// ================= INVOICE REPORT =================

const invoiceTable =
  document.getElementById("invoiceReportTable");

if (invoiceTable) {

  invoiceTable.innerHTML = "";

  products.forEach(product => {

    const quantity =
      Number(product.quantity) || 0;

    const price =
      Number(product.price) || 0;

    const totalAmount =
      quantity * price;

    const invoiceDate =
      product.mfd || "-";

    invoiceTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.invoice || "-"}
        </td>

        <td class="p-3">
          ${product.name || "-"}
        </td>

        <td class="p-3">
          ${product.supplier || "-"}
        </td>

        <td class="p-3">
          ${quantity}
        </td>

        <td class="p-3">
          ₹${totalAmount}
        </td>

        <td class="p-3">
          ${invoiceDate}
        </td>

      </tr>

    `;

  });

}

// ================= DEFAULT PAGE =================

showSection("dashboardSection");
// ================= EXPORT REPORTS CSV =================

function exportReportsCSV() {

  if (products.length === 0) {

    alert("No report data available");

    return;

  }

  let csv = [[

    "Invoice No",
    "Product",
    "Supplier",
    "Category",
    "Price",
    "Quantity",
    "Amount",
    "Status",
    "Expiry"

  ]];

  products.forEach(product => {

    const amount =
      Number(product.price) *
      Number(product.quantity);

    csv.push([

      product.invoice || "-",
      product.name || "-",
      product.supplier || "-",
      product.category || "-",
      product.price || 0,
      product.quantity || 0,
      amount,
      product.status || "-",
      product.expiry || "-"

    ]);

  });

  const csvContent =
    csv.map(row => row.join(","))
      .join("\n");

  const blob =
    new Blob([csvContent], {

      type: "text/csv"

    });

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    "Inventory_Report.csv";

  link.click();

}
// ================= SETTINGS SECTION =================

// Open Settings Page
function openSettings() {

  // Hide All Sections
  document.getElementById("dashboardSection")
    ?.classList.add("hidden");

  document.getElementById("productSection")
    ?.classList.add("hidden");

  document.getElementById("supplierSection")
    ?.classList.add("hidden");

  document.getElementById("salesSection")
    ?.classList.add("hidden");

  document.getElementById("reportsSection")
    ?.classList.add("hidden");

  // Show Settings
  document.getElementById("settingsSection")
    .classList.remove("hidden");

  // Load Saved Settings
  loadSettings();
}

// ================= DARK MODE =================

function toggleDarkMode() {

  document.body.classList.toggle("dark");

  const darkEnabled =
    document.body.classList.contains("dark");

  localStorage.setItem(
    "darkMode",
    darkEnabled
  );
}

// Load Dark Mode
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

// ================= THEME COLOR =================

function changeThemeColor() {

  const color =
    document.getElementById("themeColor").value;

  document.documentElement.style
    .setProperty("--theme-color", color);

  localStorage.setItem(
    "themeColor",
    color
  );
}

// Load Theme Color
const savedTheme =
  localStorage.getItem("themeColor");

if (savedTheme) {

  document.documentElement.style
    .setProperty("--theme-color", savedTheme);

  const themeInput =
    document.getElementById("themeColor");

  if (themeInput) {
    themeInput.value = savedTheme;
  }
}

// ================= SAVE SETTINGS =================

function saveInventorySettings() {

  const settings = {

    lowStockLimit:
      document.getElementById("lowStockLimit").value,

    expiryAlertDays:
      document.getElementById("expiryAlertDays").value,

    gst:
      document.getElementById("gstSetting").value,

    invoicePrefix:
      document.getElementById("invoicePrefix").value,

    lowStockNotification:
      document.getElementById("lowStockNotification").checked,

    expiryNotification:
      document.getElementById("expiryNotification").checked,

    dailySalesNotification:
      document.getElementById("dailySalesNotification").checked,
  };

  localStorage.setItem(
    "inventorySettings",
    JSON.stringify(settings)
  );

  alert("✅ Settings Saved Successfully");
}

// ================= LOAD SETTINGS =================

function loadSettings() {

  const settings =
    JSON.parse(
      localStorage.getItem("inventorySettings")
    );

  if (!settings) return;

  document.getElementById("lowStockLimit").value =
    settings.lowStockLimit || "";

  document.getElementById("expiryAlertDays").value =
    settings.expiryAlertDays || "";

  document.getElementById("gstSetting").value =
    settings.gst || "";

  document.getElementById("invoicePrefix").value =
    settings.invoicePrefix || "";

  document.getElementById("lowStockNotification").checked =
    settings.lowStockNotification || false;

  document.getElementById("expiryNotification").checked =
    settings.expiryNotification || false;

  document.getElementById("dailySalesNotification").checked =
    settings.dailySalesNotification || false;
}

// ================= EXPORT DATA =================

function exportData() {

  const backupData = {

    products:
      JSON.parse(localStorage.getItem("products")) || [],

    suppliers:
      JSON.parse(localStorage.getItem("suppliers")) || [],

    sales:
      JSON.parse(localStorage.getItem("sales")) || [],

    settings:
      JSON.parse(localStorage.getItem("inventorySettings")) || {}
  };

  const blob = new Blob(
    [JSON.stringify(backupData, null, 2)],
    { type: "application/json" }
  );

  const link =
    document.createElement("a");

  link.href =
    URL.createObjectURL(blob);

  link.download =
    "inventory-backup.json";

  link.click();

  alert("✅ Data Exported");
}

// ================= IMPORT DATA =================

function importData(event) {

  const file =
    event.target.files[0];

  if (!file) return;

  const reader =
    new FileReader();

  reader.onload = function (e) {

    const data =
      JSON.parse(e.target.result);

    localStorage.setItem(
      "products",
      JSON.stringify(data.products || [])
    );

    localStorage.setItem(
      "suppliers",
      JSON.stringify(data.suppliers || [])
    );

    localStorage.setItem(
      "sales",
      JSON.stringify(data.sales || [])
    );

    localStorage.setItem(
      "inventorySettings",
      JSON.stringify(data.settings || {})
    );

    alert("✅ Data Imported Successfully");

    location.reload();
  };

  reader.readAsText(file);
}

// ================= BACKUP SYSTEM =================

function backupSystem() {

  exportData();

  alert("✅ Backup Created");
}

// ================= CHANGE PASSWORD =================

function changePassword() {

  const newPassword =
    document.getElementById("newPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  if (newPassword.length < 4) {

    alert(
      "❌ Password must be at least 4 characters"
    );

    return;
  }

  if (newPassword !== confirmPassword) {

    alert("❌ Passwords do not match");

    return;
  }

  localStorage.setItem(
    "adminPassword",
    newPassword
  );

  alert("✅ Password Updated");

  document.getElementById("newPassword").value = "";

  document.getElementById("confirmPassword").value = "";
}

// ================= AUTO LOAD SETTINGS =================

loadSettings();
// ================= DARK MODE =================

function toggleDarkMode() {

  document.body.classList.toggle("dark");

  const enabled =
    document.body.classList.contains("dark");

  localStorage.setItem(
    "darkMode",
    enabled
  );

  // Update Status
  document.getElementById("themeStatus")
    .innerText = enabled
    ? "Dark Mode"
    : "Light Mode";
}

// LOAD DARK MODE
window.addEventListener("DOMContentLoaded", () => {

  const darkMode =
    localStorage.getItem("darkMode") === "true";

  if (darkMode) {

    document.body.classList.add("dark");

    document.getElementById("darkModeToggle")
      .checked = true;

    document.getElementById("themeStatus")
      .innerText = "Dark Mode";
  }
});

// ================= THEME COLOR =================

function changeThemeColor() {

  const color =
    document.getElementById("themeColor").value;

  document.documentElement.style
    .setProperty("--theme-color", color);

  localStorage.setItem(
    "themeColor",
    color
  );
}

// LOAD THEME
window.addEventListener("DOMContentLoaded", () => {

  const savedColor =
    localStorage.getItem("themeColor");

  if (savedColor) {

    document.documentElement.style
      .setProperty("--theme-color", savedColor);

    document.getElementById("themeColor")
      .value = savedColor;
  }
});

// ================= FONT SIZE =================

function changeFontSize() {

  const size =
    document.getElementById("fontSize").value;

  document.body.style.fontSize = size;

  localStorage.setItem(
    "fontSize",
    size
  );
}

// LOAD FONT SIZE
window.addEventListener("DOMContentLoaded", () => {

  const savedSize =
    localStorage.getItem("fontSize");

  if (savedSize) {

    document.body.style.fontSize =
      savedSize;

    document.getElementById("fontSize")
      .value = savedSize;
  }
});
// ================= SAVE INVENTORY SETTINGS =================

function saveInventorySettings() {

  // GET VALUES
  const lowStockLimit =
    document.getElementById("lowStockLimit").value.trim();

  const expiryAlertDays =
    document.getElementById("expiryAlertDays").value.trim();

  const gst =
    document.getElementById("gstSetting").value.trim();

  // ================= VALIDATION =================

  // Empty Validation
  if (
    lowStockLimit === "" ||
    expiryAlertDays === "" ||
    gst === ""
  ) {

    alert("❌ Please fill all inventory settings");

    return;
  }

  // Number Validation
  if (
    Number(lowStockLimit) <= 0
  ) {

    alert("❌ Low Stock Limit must be greater than 0");

    return;
  }

  if (
    Number(expiryAlertDays) <= 0
  ) {

    alert("❌ Expiry Alert Days must be greater than 0");

    return;
  }

  // GST Validation
  if (
    Number(gst) < 0 ||
    Number(gst) > 100
  ) {

    alert("❌ GST must be between 0 and 100");

    return;
  }

  // ================= SAVE SETTINGS =================

  const inventorySettings = {

    lowStockLimit:
      Number(lowStockLimit),

    expiryAlertDays:
      Number(expiryAlertDays),

    gst:
      Number(gst)
  };

  // Save To LocalStorage
  localStorage.setItem(
    "inventorySettings",
    JSON.stringify(inventorySettings)
  );

  alert("✅ Inventory Settings Saved");
}

// ================= LOAD INVENTORY SETTINGS =================

function loadInventorySettings() {

  const savedSettings =
    JSON.parse(
      localStorage.getItem("inventorySettings")
    );

  // If No Settings
  if (!savedSettings) return;

  // Load Saved Values
  document.getElementById("lowStockLimit").value =
    savedSettings.lowStockLimit || "";

  document.getElementById("expiryAlertDays").value =
    savedSettings.expiryAlertDays || "";

  document.getElementById("gstSetting").value =
    savedSettings.gst || "";
}

// ================= AUTO LOAD =================

window.addEventListener(
  "DOMContentLoaded",
  loadInventorySettings
);
// ================= SAVE NOTIFICATION SETTINGS =================

function saveNotificationSettings() {

  const lowStock =
    document.getElementById("lowStockNotification").checked;

  const expiry =
    document.getElementById("expiryNotification").checked;

  const dailySales =
    document.getElementById("dailySalesNotification").checked;

  // VALIDATION
  if (
    !lowStock &&
    !expiry &&
    !dailySales
  ) {

    alert(
      "❌ Please select at least one notification"
    );

    return;
  }

  // SAVE SETTINGS
  const notificationSettings = {

    lowStockNotification: lowStock,

    expiryNotification: expiry,

    dailySalesNotification: dailySales
  };

  localStorage.setItem(
    "notificationSettings",
    JSON.stringify(notificationSettings)
  );

  alert("✅ Notification Settings Saved");
}
// ================= LOAD NOTIFICATION SETTINGS =================

function loadNotificationSettings() {

  const savedNotifications =
    JSON.parse(
      localStorage.getItem("notificationSettings")
    );

  // If No Settings
  if (!savedNotifications) return;

  // Load Saved States
  document.getElementById("lowStockNotification").checked =
    savedNotifications.lowStockNotification || false;

  document.getElementById("expiryNotification").checked =
    savedNotifications.expiryNotification || false;

  document.getElementById("dailySalesNotification").checked =
    savedNotifications.dailySalesNotification || false;
}

// ================= AUTO LOAD =================

window.addEventListener(
  "DOMContentLoaded",
  loadNotificationSettings
);
function toggleSidebar() {

  document.getElementById("sidebar")
    .classList.toggle("-translate-x-full");
}