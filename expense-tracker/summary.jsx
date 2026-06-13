// ─── React Component: SummaryCards ───────────────────────────────────────────
// This component renders the Income / Expense / Balance cards.
// It reads window.summaryData (set by app.js) and re-renders whenever
// app.js calls window.renderSummary().

const { useState, useEffect } = React;

function SummaryCards() {
  const [data, setData] = useState({ income: 0, expense: 0, balance: 0 });

  useEffect(() => {
    // Expose a function so plain JS (app.js) can trigger a React re-render
    window.renderSummary = (newData) => setData({ ...newData });
  }, []);

  const fmt = (n) => `₹${n.toFixed(2)}`;

  return (
    <div className="summary">
      <div className="summary-card income">
        <p>Total Income</p>
        <h2>{fmt(data.income)}</h2>
      </div>
      <div className="summary-card expense">
        <p>Total Expense</p>
        <h2>{fmt(data.expense)}</h2>
      </div>
      <div className="summary-card balance">
        <p>Balance</p>
        <h2>{fmt(data.balance)}</h2>
      </div>
    </div>
  );
}

// Mount the React component into the placeholder div
const summaryRoot = ReactDOM.createRoot(document.getElementById('summary-root'));
summaryRoot.render(<SummaryCards />);
