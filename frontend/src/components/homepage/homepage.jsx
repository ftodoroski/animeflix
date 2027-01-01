import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from "react-router-dom";
import { loginSuccess } from '../../utils/auth_api_util';
import ServerWakeupNotice from '../modals/alerts/server_wakeup_notice';

const HomePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [isDemoLoading, setIsDemoLoading] = useState(false);

    const loginAsDemoUser = () => {
        if (isDemoLoading) return;
        setIsDemoLoading(true);

        dispatch(loginSuccess({ email: 'demo102@gmail.com', password: '0000' }))
            .unwrap()
            .then(() => {
                navigate('/profiles');
            })
            .catch(() => {
                setIsDemoLoading(false);
            });
    };

    return (
        <main className='homepage-background'>
            <ServerWakeupNotice isActive={isDemoLoading} />

            <section className='homepage'>
                <div className='welcome'>
                    <h1>All of Animeflix</h1>
                    <h1>Right on your browser!</h1>
                </div>

                <Link to='/signup'>
                    <button className='free'>Sign up for a Free Trial</button>
                </Link>

                <button
                    className='demo'
                    onClick={loginAsDemoUser}
                    disabled={isDemoLoading}
                >
                    Demo
                </button>
            </section>
        </main>
    );
};

export default HomePage;
