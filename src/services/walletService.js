const getBalance = async (userId) => {
    // La suma algebraica de todos los movimientos
    const [result] = await db.query(
        'SELECT SUM(amount) as total FROM tokens_ledger WHERE user_id = ?',
        [userId]
    );
    return result[0].total || 0;
};