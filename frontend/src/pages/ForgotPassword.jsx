import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // In a real application, make API call here.
        // For this scope, simulating the recovery flow.
        setSubmitted(true);
    };

    return (
        <div className="flex items-center justify-center h-screen overflow-y-auto bg-bg-base">
            <div className="card w-full max-w-md p-8 flex flex-col items-center">
                <h1 className="text-3xl font-bold mb-4 text-center">Password Recovery</h1>

                {submitted ? (
                    <div className="text-center w-full">
                        <p className="mb-6">If the email <span className="text-white font-bold">{email}</span> exists in our system, you will receive password reset instructions.</p>
                        <Link to="/login" className="btn-primary py-3 inline-block w-full">Return to Login</Link>
                    </div>
                ) : (
                    <>
                        <p className="subtext text-center mb-8">
                            Enter your email address and we will send you a link to reset your password or answer your security questions.
                        </p>
                        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                            <div className="flex flex-col gap-2 mb-4">
                                <label className="font-semibold text-sm">Email address</label>
                                <input
                                    type="email"
                                    placeholder="name@domain.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary w-full py-3 mb-4">Send Recovery Email</button>
                        </form>
                        <Link to="/login" className="subtext hover:text-white transition-colors mt-4">Remembered your password? Log in</Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
