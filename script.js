async function fetchStats() {
    const handle = document.getElementById('handle').value.trim();
    if(!handle) return alert("Please enter a handle!");

    const url = `https://codeforces.com/api/user.status?handle=${handle}`;
    const summaryDiv = document.getElementById('summary');
    const tableDiv = document.getElementById('tableDiv');
    summaryDiv.innerHTML = "Loading...";
    tableDiv.innerHTML = "";

    try {
        const res = await fetch(url);
        const data = await res.json();

        if(data.status !== "OK"){
            summaryDiv.innerHTML = "Invalid handle or API error!";
            return;
        }

        let solved = new Set();
        let freq = {};

        for(const sub of data.result){
            if(sub.verdict === "OK"){
                const p = sub.problem;
                const id = `${p.contestId}-${p.index}`;
                if(solved.has(id)) continue;
                solved.add(id);

                if(p.rating){
                    freq[p.rating] = (freq[p.rating] || 0) + 1;
                }
            }
        }

       
        let totalSolved = solved.size;
        let maxRating = Math.max(...Object.keys(freq).map(Number),0);
        summaryDiv.innerHTML = `
            <div class="d-flex justify-content-center gap-4">
                <div class="card p-3 bg-primary text-white">Total Solved: ${totalSolved}</div>
                <div class="card p-3 bg-success text-white">Max Rating Solved: ${maxRating}</div>
            </div>
        `;

        const ctx = document.getElementById('chart').getContext('2d');
        const ratings = Object.keys(freq).sort((a,b)=>a-b);
        const counts = ratings.map(r => freq[r]);

        if(window.cfChart) window.cfChart.destroy();
        window.cfChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ratings,
                datasets: [{
                    label: 'Problems Solved',
                    data: counts,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)'
                }]
            },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });

     
        let html = `<table class="table table-striped table-bordered mt-4"><thead><tr><th>Rating</th><th>Solved</th></tr></thead><tbody>`;
        for(const r of ratings){
            html += `<tr><td>${r}</td><td>${freq[r]}</td></tr>`;
        }
        html += "</tbody></table>";
        tableDiv.innerHTML = html;

    } catch(err){
        summaryDiv.innerHTML = "Error fetching data!";
        console.error(err);
    }
}
