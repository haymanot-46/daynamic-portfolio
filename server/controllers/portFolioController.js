import {
  get_all_retrive,
  add_portfolio,
  get_by_id,
  updatPortfolio,
  deletPortfolio,
} from "../models/portfolioModel.js";

export const addInformation = async (req, res) => {
  try {
    const data = req.body;

    if (!data.title) {
      return res.status(400).json({
        message: "Project title is required",
      });
    }

    const result = await add_portfolio(data);

    return res.status(201).json({
      message: "Portfolio created successfully",
      results: {
        id: result.insertId,
        ...data,
      },
    });
  } catch (error) {
    console.error("ADD ERROR:", error.message);
    return res.status(500).json({
      message: "Failed to create portfolio",
    });
  }
};

export const getAlldata = async (req, res) => {
  try {
    const results = await get_all_retrive();
    return res.status(200).json(results);
  } catch (error) {
    console.error("GET ERROR:", error.message);
    return res.status(500).json({
      message: "Database error",
    });
  }
};

export const getById = async (req, res) => {
  try {
    const results = await get_by_id(req.params.id);

    if (results.length === 0) {
      return res.status(404).json({
        message: "Portfolio not found",
      });
    }

    return res.status(200).json(results[0]);
  } catch (error) {
    return res.status(500).json({
      message: "Database error",
    });
  }
};

export const edit_portfolio = async (req, res) => {
  try {
    const result = await updatPortfolio(req.params.id, req.body);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Portfolio not found",
      });
    }

    return res.status(200).json({
      message: "Portfolio updated successfully",
    });
  } catch (error) {
    console.error("UPDATE ERROR:", error.message);
    return res.status(500).json({
      message: "Failed to update portfolio",
    });
  }
};

export const deletData = async (req, res) => {
  try {
    const result = await deletPortfolio(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Portfolio not found",
      });
    }

    return res.status(200).json({
      message: "Portfolio deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete portfolio",
    });
  }
};
