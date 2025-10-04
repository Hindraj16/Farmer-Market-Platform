import React, { useState } from "react";

function Reviews() {
  const [reviews, setReviews] = useState([
    { id: 1, user: "Ramesh", rating: 5, comment: "Fresh and organic mangoes!", date: "2025-09-01" },
    { id: 2, user: "Priya", rating: 4, comment: "Good quality vegetables, but delivery was late.", date: "2025-09-05" },
  ]);
  const [reviewText, setReviewText] = useState("");

  const handleSubmit = () => {
    if (reviewText.trim() === "") return;
    const newReview = {
      id: reviews.length + 1,
      user: "Guest", // Or you can get the current user's name
      rating: 5, // You can add a rating input later
      comment: reviewText,
      date: new Date().toISOString().slice(0, 10), // Get current date
    };
    setReviews([...reviews, newReview]);
    setReviewText(""); // Clear the textarea after submission
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-green-700">🌟 Customer Reviews</h2>

      {/* Add Review */}
      <div className="bg-white shadow-md rounded-2xl p-4 mb-6">
        <textarea
          placeholder="Write your review..."
          className="w-full border rounded-lg p-2 mb-2"
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
        ></textarea>
        <button
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          onClick={handleSubmit}
        >
          Submit Review
        </button>
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
            <div className="flex justify-between">
              <h3 className="font-semibold text-lg">{r.user}</h3>
              <span className="text-yellow-500">{"⭐".repeat(r.rating)}</span>
            </div>
            <p className="text-gray-600 mt-1">{r.comment}</p>
            <p className="text-xs text-gray-400 mt-2">{r.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Reviews;