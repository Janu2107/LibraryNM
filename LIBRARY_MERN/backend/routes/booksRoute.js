import express from "express";
import { Book } from "../models/bookModel.js";

const router = express.Router();


// 1️⃣ INSERT BOOK (Create)
router.post("/", async (req, res) => {
  try {
    const { title, author, category, publishedYear, availableCopies } = req.body;

    if (!title || !author || !category || !publishedYear || availableCopies == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (availableCopies < 0) {
      return res.status(400).json({ message: "Available copies cannot be negative" });
    }

    const book = await Book.create({
      title,
      author,
      category,
      publishedYear,
      availableCopies,
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 2️⃣ READ ALL BOOKS
router.get("/", async (req, res) => {
  try {
    const books = await Book.find({});
    res.status(200).json({ count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 📘 READ BOOKS BY CATEGORY
router.get("/category/:category", async (req, res) => {
  try {
    const books = await Book.find({ category: req.params.category });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 📅 READ BOOKS AFTER 2015
router.get("/after/2015", async (req, res) => {
  try {
    const books = await Book.find({ publishedYear: { $gt: 2015 } });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 3️⃣ UPDATE COPIES (Increase / Decrease)
router.put("/copies/:id", async (req, res) => {
  try {
    const { change } = req.body; // +1 or -1

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies + change < 0) {
      return res.status(400).json({ message: "Negative stock not allowed" });
    }

    book.availableCopies += change;
    await book.save();

    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🔁 UPDATE CATEGORY
router.put("/category/:id", async (req, res) => {
  try {
    const { category } = req.body;

    if (!category) {
      return res.status(400).json({ message: "Category is required" });
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { category },
      { new: true }
    );

    if (!book) return res.status(404).json({ message: "Book not found" });

    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 4️⃣ DELETE BOOK IF COPIES = 0
router.delete("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies > 0) {
      return res
        .status(400)
        .json({ message: "Book cannot be deleted unless copies are zero" });
    }

    await Book.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Book removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
