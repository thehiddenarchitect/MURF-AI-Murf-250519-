"""
Security Scanner Module
Performs vulnerability scanning, port scanning, and security analysis
"""
import logging
import asyncio
import re
from typing import Dict, Any, List, Optional
import httpx
import jwt as pyjwt
from datetime import datetime

logger = logging.getLogger(__name__)

class SecurityScanner:
    """Security scanning utilities"""
    
    def __init__(self):
        self.timeout = 10.0
        
    async def port_scan(self, target: str, options: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Perform port scanning on target
        Note: Requires python-nmap and nmap installed on system
        """
        try:
            # Simulate port scan (actual nmap requires system installation)
            logger.info(f"Port scanning {target}")
            
            # Common ports to check
            common_ports = options.get("ports", [80, 443, 22, 21, 25, 3306, 5432, 8080]) if options else [80, 443, 22, 21, 25, 3306, 5432, 8080]
            
            open_ports = []
            closed_ports = []
            
            # Simulate port checking (in production, use python-nmap)
            for port in common_ports:
                try:
                    # Simple TCP connection test
                    reader, writer = await asyncio.wait_for(
                        asyncio.open_connection(target, port),
                        timeout=2.0
                    )
                    writer.close()
                    await writer.wait_closed()
                    open_ports.append({
                        "port": port,
                        "state": "open",
                        "service": self._identify_service(port)
                    })
                except:
                    closed_ports.append(port)
            
            return {
                "target": target,
                "scan_type": "port",
                "open_ports": open_ports,
                "closed_ports": closed_ports,
                "total_scanned": len(common_ports),
                "vulnerabilities": self._assess_port_vulnerabilities(open_ports)
            }
            
        except Exception as e:
            logger.error(f"Port scan error: {str(e)}")
            return {
                "target": target,
                "scan_type": "port",
                "error": str(e),
                "open_ports": [],
                "vulnerabilities": []
            }
    
    async def vulnerability_scan(self, target: str, options: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Perform comprehensive vulnerability scanning
        Checks for common web vulnerabilities
        """
        try:
            logger.info(f"Vulnerability scanning {target}")
            
            vulnerabilities = []
            
            # Ensure target has protocol
            if not target.startswith(('http://', 'https://')):
                target = f"https://{target}"
            
            async with httpx.AsyncClient(timeout=self.timeout, verify=False) as client:
                # Check 1: Security headers
                header_vulns = await self._check_security_headers(client, target)
                vulnerabilities.extend(header_vulns)
                
                # Check 2: SSL/TLS configuration
                ssl_vulns = await self._check_ssl_config(target)
                vulnerabilities.extend(ssl_vulns)
                
                # Check 3: Common paths exposure
                path_vulns = await self._check_exposed_paths(client, target)
                vulnerabilities.extend(path_vulns)
                
                # Check 4: Information disclosure
                info_vulns = await self._check_info_disclosure(client, target)
                vulnerabilities.extend(info_vulns)
            
            return {
                "target": target,
                "scan_type": "vulnerability",
                "vulnerabilities": vulnerabilities,
                "total_found": len(vulnerabilities),
                "severity_breakdown": self._categorize_severity(vulnerabilities)
            }
            
        except Exception as e:
            logger.error(f"Vulnerability scan error: {str(e)}")
            return {
                "target": target,
                "scan_type": "vulnerability",
                "error": str(e),
                "vulnerabilities": []
            }
    
    async def analyze_jwt(self, token: str, options: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Analyze JWT token for security issues
        """
        try:
            logger.info("Analyzing JWT token")
            
            vulnerabilities = []
            
            # Decode without verification to inspect
            try:
                header = pyjwt.get_unverified_header(token)
                payload = pyjwt.decode(token, options={"verify_signature": False})
                
                # Check 1: Algorithm
                if header.get("alg") == "none":
                    vulnerabilities.append({
                        "type": "JWT_NONE_ALGORITHM",
                        "severity": "critical",
                        "description": "JWT uses 'none' algorithm - no signature verification"
                    })
                
                # Check 2: Weak algorithms
                if header.get("alg") in ["HS256", "HS384", "HS512"]:
                    vulnerabilities.append({
                        "type": "JWT_WEAK_ALGORITHM",
                        "severity": "medium",
                        "description": f"JWT uses symmetric algorithm {header.get('alg')} - vulnerable to brute force"
                    })
                
                # Check 3: Expiration
                if "exp" not in payload:
                    vulnerabilities.append({
                        "type": "JWT_NO_EXPIRATION",
                        "severity": "high",
                        "description": "JWT has no expiration claim - token never expires"
                    })
                
                # Check 4: Sensitive data in payload
                sensitive_keys = ["password", "secret", "api_key", "private_key"]
                for key in sensitive_keys:
                    if key in str(payload).lower():
                        vulnerabilities.append({
                            "type": "JWT_SENSITIVE_DATA",
                            "severity": "high",
                            "description": f"JWT payload may contain sensitive data: {key}"
                        })
                
                return {
                    "token_valid": True,
                    "header": header,
                    "payload": payload,
                    "vulnerabilities": vulnerabilities,
                    "risk_level": self._calculate_jwt_risk(vulnerabilities)
                }
                
            except pyjwt.DecodeError as e:
                return {
                    "token_valid": False,
                    "error": "Invalid JWT format",
                    "vulnerabilities": [{
                        "type": "JWT_INVALID",
                        "severity": "info",
                        "description": str(e)
                    }]
                }
                
        except Exception as e:
            logger.error(f"JWT analysis error: {str(e)}")
            return {
                "error": str(e),
                "vulnerabilities": []
            }
    
    async def _check_security_headers(self, client: httpx.AsyncClient, target: str) -> List[Dict]:
        """Check for missing security headers"""
        vulnerabilities = []
        
        try:
            response = await client.get(target)
            headers = response.headers
            
            required_headers = {
                "X-Frame-Options": "Clickjacking protection missing",
                "X-Content-Type-Options": "MIME-sniffing protection missing",
                "Strict-Transport-Security": "HSTS not enabled",
                "Content-Security-Policy": "CSP not configured",
                "X-XSS-Protection": "XSS protection header missing"
            }
            
            for header, description in required_headers.items():
                if header not in headers:
                    vulnerabilities.append({
                        "type": f"MISSING_HEADER_{header.upper().replace('-', '_')}",
                        "severity": "medium",
                        "description": description
                    })
                    
        except Exception as e:
            logger.error(f"Header check error: {str(e)}")
        
        return vulnerabilities
    
    async def _check_ssl_config(self, target: str) -> List[Dict]:
        """Check SSL/TLS configuration"""
        vulnerabilities = []
        
        if target.startswith("http://"):
            vulnerabilities.append({
                "type": "NO_SSL",
                "severity": "high",
                "description": "Site not using HTTPS - data transmitted in plaintext"
            })
        
        return vulnerabilities
    
    async def _check_exposed_paths(self, client: httpx.AsyncClient, target: str) -> List[Dict]:
        """Check for exposed sensitive paths"""
        vulnerabilities = []
        
        sensitive_paths = [
            "/.git/config",
            "/.env",
            "/admin",
            "/phpmyadmin",
            "/wp-admin",
            "/.aws/credentials",
            "/config.php",
            "/backup.sql"
        ]
        
        for path in sensitive_paths:
            try:
                response = await client.get(f"{target}{path}", follow_redirects=False)
                if response.status_code in [200, 301, 302]:
                    vulnerabilities.append({
                        "type": "EXPOSED_PATH",
                        "severity": "high",
                        "description": f"Sensitive path exposed: {path}",
                        "path": path
                    })
            except:
                pass
        
        return vulnerabilities
    
    async def _check_info_disclosure(self, client: httpx.AsyncClient, target: str) -> List[Dict]:
        """Check for information disclosure"""
        vulnerabilities = []
        
        try:
            response = await client.get(target)
            
            # Check server header
            if "Server" in response.headers:
                server = response.headers["Server"]
                vulnerabilities.append({
                    "type": "SERVER_VERSION_DISCLOSURE",
                    "severity": "low",
                    "description": f"Server version disclosed: {server}"
                })
            
            # Check for error messages in response
            error_patterns = [
                r"SQL syntax",
                r"mysql_fetch",
                r"Warning:",
                r"Fatal error",
                r"stack trace"
            ]
            
            for pattern in error_patterns:
                if re.search(pattern, response.text, re.IGNORECASE):
                    vulnerabilities.append({
                        "type": "ERROR_MESSAGE_DISCLOSURE",
                        "severity": "medium",
                        "description": f"Error message pattern found: {pattern}"
                    })
                    break
                    
        except Exception as e:
            logger.error(f"Info disclosure check error: {str(e)}")
        
        return vulnerabilities
    
    def _identify_service(self, port: int) -> str:
        """Identify common services by port"""
        services = {
            21: "FTP",
            22: "SSH",
            25: "SMTP",
            80: "HTTP",
            443: "HTTPS",
            3306: "MySQL",
            5432: "PostgreSQL",
            8080: "HTTP-Alt",
            27017: "MongoDB"
        }
        return services.get(port, "Unknown")
    
    def _assess_port_vulnerabilities(self, open_ports: List[Dict]) -> List[Dict]:
        """Assess vulnerabilities based on open ports"""
        vulnerabilities = []
        
        risky_ports = {
            21: ("FTP", "Unencrypted file transfer protocol"),
            23: ("Telnet", "Unencrypted remote access"),
            3306: ("MySQL", "Database exposed to network"),
            5432: ("PostgreSQL", "Database exposed to network"),
            27017: ("MongoDB", "Database exposed to network")
        }
        
        for port_info in open_ports:
            port = port_info["port"]
            if port in risky_ports:
                service, desc = risky_ports[port]
                vulnerabilities.append({
                    "type": f"EXPOSED_{service.upper()}",
                    "severity": "high",
                    "description": f"{desc} on port {port}"
                })
        
        return vulnerabilities
    
    def _categorize_severity(self, vulnerabilities: List[Dict]) -> Dict[str, int]:
        """Categorize vulnerabilities by severity"""
        breakdown = {"critical": 0, "high": 0, "medium": 0, "low": 0, "info": 0}
        
        for vuln in vulnerabilities:
            severity = vuln.get("severity", "info")
            breakdown[severity] = breakdown.get(severity, 0) + 1
        
        return breakdown
    
    def _calculate_jwt_risk(self, vulnerabilities: List[Dict]) -> str:
        """Calculate JWT risk level"""
        if not vulnerabilities:
            return "low"
        
        severities = [v.get("severity") for v in vulnerabilities]
        
        if "critical" in severities:
            return "critical"
        elif "high" in severities:
            return "high"
        elif "medium" in severities:
            return "medium"
        else:
            return "low"
    
    def calculate_risk_score(self, scan_result: Dict[str, Any]) -> int:
        """
        Calculate overall risk score (0-100)
        Higher score = more risk
        """
        score = 0
        
        vulnerabilities = scan_result.get("vulnerabilities", [])
        
        severity_weights = {
            "critical": 25,
            "high": 15,
            "medium": 8,
            "low": 3,
            "info": 1
        }
        
        for vuln in vulnerabilities:
            severity = vuln.get("severity", "info")
            score += severity_weights.get(severity, 0)
        
        # Cap at 100
        return min(score, 100)
