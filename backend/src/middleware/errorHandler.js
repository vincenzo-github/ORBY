export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.code === 'P2002') {
    return res.status(400).json({ 
      error: 'Este email já está em uso' 
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      error: err.message 
    });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor'
  });
};
