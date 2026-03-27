import React from 'react';
import ConnectionStatus from './ConnectionStatus';
import XSignConnectionStatus from './XSignConnectionStatus';

const ConnectionStatusGroup = () => {
    return (
        <div className="flex items-center space-x-2 mr-2">
            <ConnectionStatus />
            <XSignConnectionStatus />
        </div>
    );
};

export default ConnectionStatusGroup;
