const approvalService = require('../services/approval.service');

const getAllContent = async (req, res) => {
  try {
    const contents = await approvalService.getAllContent();
    res.status(200).json({ success: true, data: contents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPendingContent = async (req, res) => {
  try {
    const contents = await approvalService.getPendingContent();
    res.status(200).json({ success: true, data: contents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const approveContent = async (req, res) => {
  try {
    const { id } = req.params;
    const content = await approvalService.approveContent(id, req.user.id);
    res.status(200).json({ success: true, message: 'Content approved', data: content });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const rejectContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const content = await approvalService.rejectContent(id, req.user.id, rejection_reason);
    res.status(200).json({ success: true, message: 'Content rejected', data: content });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { getAllContent, getPendingContent, approveContent, rejectContent };