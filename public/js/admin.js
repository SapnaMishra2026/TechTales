
window.onload = function() {
  const ctx1 = document.getElementById('salesChart').getContext('2d');
  new Chart(ctx1, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
      datasets: [{ label: 'Profit (₹)', data: [5000, 15000, 12000, 25000, 32000], borderColor: '#ff9900', tension: 0.4, fill: true, backgroundColor: 'rgba(255, 153, 0, 0.2)' }]
    },
    options: { color: 'white', scales: { x: { ticks: {color: 'white'} }, y: { ticks: {color: 'white'} } } }
  });

  const ctx2 = document.getElementById('categoryChart').getContext('2d');
  new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ['Mobiles', 'Books', 'Electronics', 'Art'],
      datasets: [{ data: [45, 25, 20, 10], backgroundColor: ['#ff0055', '#ff9900', '#28a745', '#17a2b8'] }]
    },
    options: { color: 'white', plugins: { legend: { labels: {color: 'white'} } } }
  });
};

async function addProduct() {
  const name = document.getElementById("name").value;
  const price = document.getElementById("price").value;
  const stock = document.getElementById("stock").value;
  const description = document.getElementById("description").value;
  const category = document.getElementById("category").value;
  const imageFile = document.getElementById("image").files[0];

  if (!name || !price || !stock || !description || !category || !imageFile) {
    alert("Please fill all fields, including quantity."); return;
  }

  const formData = new FormData();
  formData.append("name", name);
  formData.append("price", price);
  formData.append("stock", stock);
  formData.append("description", description);
  formData.append("category", category);
  formData.append("image", imageFile); 

  try {
    const res = await fetch("http://localhost:5000/api/products", { method: "POST", body: formData });
    if (res.ok) { alert("Product Added Successfully!"); location.reload(); }
  } catch (error) { alert("Server Error."); }
}