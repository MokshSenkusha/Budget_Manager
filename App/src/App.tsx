// Main Expense Tracker Application Component
import { useState, useEffect } from "react";
import { Trash2, CreditCard as Edit2, Plus } from "lucide-react";

// Interface for expense object structure
interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
}

// Backend API URL
const API_URL = "http://localhost:5000/expenses";

function App() {
  // State management using React hooks
  const [expenses, setExpenses] = useState<Expense[]>([]); // List of all expenses
  const [amount, setAmount] = useState(""); // Form input for amount
  const [category, setCategory] = useState(""); // Form input for category
  const [description, setDescription] = useState(""); // Form input for description
  const [editingId, setEditingId] = useState<string | null>(null); // ID of expense being edited
  const [loading, setLoading] = useState(false); // Loading state for API calls

  // Fetch all expenses when component mounts
  useEffect(() => {
    fetchExpenses();
  }, []);

  // Function to fetch expenses from backend
  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      alert("Failed to fetch expenses");
    }
  };

  // Function to add a new expense
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!amount || !category || !description) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          description,
        }),
      });

      if (response.ok) {
        // Clear form and refresh list
        setAmount("");
        setCategory("");
        setDescription("");
        fetchExpenses();
      } else {
        alert("Failed to add expense");
      }
    } catch (error) {
      console.error("Error adding expense:", error);
      alert("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  // Function to update an existing expense
  const handleUpdateExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingId) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          description,
        }),
      });

      if (response.ok) {
        // Clear form and editing state, refresh list
        setAmount("");
        setCategory("");
        setDescription("");
        setEditingId(null);
        fetchExpenses();
      } else {
        alert("Failed to update expense");
      }
    } catch (error) {
      console.error("Error updating expense:", error);
      alert("Failed to update expense");
    } finally {
      setLoading(false);
    }
  };

  // Function to delete an expense
  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchExpenses();
      } else {
        alert("Failed to delete expense");
      }
    } catch (error) {
      console.error("Error deleting expense:", error);
      alert("Failed to delete expense");
    }
  };

  // Function to populate form with expense data for editing
  const handleEditClick = (expense: Expense) => {
    setEditingId(expense._id);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setDescription(expense.description);
  };

  // Function to cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setAmount("");
    setCategory("");
    setDescription("");
  };

  // Calculate total sum of all expenses
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
      {/* Header */}
      <h1
        style={{
          fontSize: "32px",
          fontWeight: "bold",
          marginBottom: "10px",
          textAlign: "center",
        }}
      >
        Expense Tracker
      </h1>
      <p style={{ textAlign: "center", color: "#666", marginBottom: "30px" }}>
        Track your daily expenses efficiently
      </p>

      {/* Total Expenses Display */}
      <div
        style={{
          backgroundColor: "#4CAF50",
          color: "white",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "30px",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "18px", marginBottom: "5px" }}>
          Total Expenses
        </h2>
        <p style={{ fontSize: "36px", fontWeight: "bold" }}>
          ${totalExpenses.toFixed(2)}
        </p>
      </div>

      {/* Add/Edit Expense Form */}
      <div
        style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "30px",
        }}
      >
        <h3
          style={{ fontSize: "20px", marginBottom: "20px", fontWeight: "600" }}
        >
          {editingId ? "Edit Expense" : "Add New Expense"}
        </h3>

        <form onSubmit={editingId ? handleUpdateExpense : handleAddExpense}>
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "500",
              }}
            >
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
              }}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "500",
              }}
            >
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Food, Transport, Entertainment"
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "500",
              }}
            >
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the expense"
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1,
                backgroundColor: editingId ? "#FF9800" : "#4CAF50",
                color: "white",
                padding: "12px",
                border: "none",
                borderRadius: "4px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "600",
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
              {loading
                ? "Processing..."
                : editingId
                ? "Update Expense"
                : "Add Expense"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                style={{
                  backgroundColor: "#666",
                  color: "white",
                  padding: "12px 20px",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Expenses List */}
      <div
        style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <h3
          style={{ fontSize: "20px", marginBottom: "20px", fontWeight: "600" }}
        >
          Expense History
        </h3>

        {expenses.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", padding: "20px" }}>
            No expenses yet. Add your first expense above!
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {expenses.map((expense) => (
              <div
                key={expense._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "6px",
                  backgroundColor: "#fafafa",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "15px",
                      marginBottom: "5px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "24px",
                        fontWeight: "bold",
                        color: "#4CAF50",
                      }}
                    >
                      ${expense.amount.toFixed(2)}
                    </span>
                    <span
                      style={{
                        backgroundColor: "#2196F3",
                        color: "white",
                        padding: "4px 12px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "600",
                      }}
                    >
                      {expense.category}
                    </span>
                  </div>
                  <p style={{ color: "#666", fontSize: "14px" }}>
                    {expense.description}
                  </p>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    onClick={() => handleEditClick(expense)}
                    style={{
                      backgroundColor: "#FF9800",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "8px 12px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteExpense(expense._id)}
                    style={{
                      backgroundColor: "#f44336",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "8px 12px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
