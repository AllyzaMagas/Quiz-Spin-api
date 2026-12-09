module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    school_id: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('player', 'admin'),
      allowNull: false,
      defaultValue: 'player',
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'users',
    timestamps: false,
    defaultScope: {
      attributes: { exclude: ['password_hash'] },
    },
    scopes: {
      // include the password hash only for login lookups
      withPassword: {
        attributes: { include: ['password_hash'] },
      },
    },
  });

  User.findForLogin = async function (schoolId) {
    return User.scope('withPassword').findOne({ where: { school_id: schoolId } });
  };

  return User;
};
