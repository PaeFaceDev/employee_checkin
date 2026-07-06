
# Project Transection Check in Employee

Project for check employee check in and not check in at business List Data.

## Tech Stack

**Next.js:** Version 16.2.10

**React:** Version 19.2.4

**React-Dom:** Version 19.2.4


## API


## 🔗 Links
https://github.com/PaeFaceDev/CleanArchetitureAPI.git

fast API Save Data on Cache.

```
public async Task<List<Employee>> GetEmployeesByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            _logger.LogInformation("GetEmployeesByDateRangeAsync called - StartDate: {StartDate}, EndDate: {EndDate}", startDate, endDate);
            
            // Try to get from cache - cache by individual days
            var allEmployees = new List<Employee>();
            var currentDate = startDate;
            
            while (currentDate <= endDate)
            {
                var dayCacheKey = $"employees_day_{currentDate:yyyyMMdd}";
                
                _logger.LogInformation("Checking cache for day: {Date}, Key: {CacheKey}", currentDate.ToString("yyyy-MM-dd"), dayCacheKey);
                
                if (_cache.TryGetValue(dayCacheKey, out List<Employee>? dayEmployees))
                {
                    if (dayEmployees != null)
                    {
                        _logger.LogInformation("Cache HIT for day: {Date}, Count: {Count}", currentDate.ToString("yyyy-MM-dd"), dayEmployees.Count);
                        allEmployees.AddRange(dayEmployees);
                    }
                }
                else
                {
                    // If not in cache, query for this specific day
                    var dateStr = currentDate.ToString("yyyy-MM-dd");
                    
                    var connection = _faceScanDbContext.Database.GetDbConnection();
                    await connection.OpenAsync();
                    
                    try
                    {
                        using var command = connection.CreateCommand();
                        command.CommandText = @"
                            SELECT 
                                t.EMPLOYEEID,
                                t.ACCESSDATE,
                                t.ACCESSTIME,
                                t.PERSONGROUP,
                                t.HTCPERSONID,
                                t.FACTORY,
                                t.PERSONNAME,
                                t.TITLE,
                                t.SHIFT
                            FROM public.tbscantime as t
                            WHERE t.ACCESSDATE >= @date
                                AND t.ACCESSTIME >= '00:00:00'
                                AND t.ACCESSTIME <= '23:59:59'
                                AND t.EMPLOYEEID not like 'V%'
                            ORDER BY t.ACCESSTIME desc";
                        
                        var dateParam = command.CreateParameter();
                        dateParam.ParameterName = "@date";
                        dateParam.Value = dateStr;
                        command.Parameters.Add(dateParam);
                        
                        using var reader = await command.ExecuteReaderAsync();
                        dayEmployees = new List<Employee>();
                        
                        while (await reader.ReadAsync())
                        {
                            dayEmployees.Add(new Employee
                            {
                                Workday = reader["EMPLOYEEID"].ToString() ?? string.Empty,
                                AccessDate = DateTime.Parse(reader["ACCESSDATE"].ToString() ?? "1900-01-01"),
                                AccessTime = TimeSpan.Parse(reader["ACCESSTIME"].ToString() ?? "00:00:00"),
                                Department = reader["PERSONGROUP"].ToString() ?? string.Empty,
                                EmployeeID = reader["HTCPERSONID"].ToString() ?? string.Empty,
                                Factory = reader["FACTORY"].ToString() ?? string.Empty,
                                FullName = reader["PERSONNAME"].ToString() ?? string.Empty,
                                NameTitle = reader["TITLE"].ToString() ?? string.Empty,
                                Shift = reader["SHIFT"].ToString() ?? string.Empty
                            });
                        }
                        
                        // Cache this day's data for 1 hour
                        _cache.Set(dayCacheKey, dayEmployees, TimeSpan.FromHours(1));
                        _logger.LogInformation("Cached data for day: {Date}, Count: {Count}", currentDate.ToString("yyyy-MM-dd"), dayEmployees.Count);
                        allEmployees.AddRange(dayEmployees);
                    }
                    finally
                    {
                        await connection.CloseAsync();
                    }
                }
                
                currentDate = currentDate.AddDays(1);
            }
            
            _logger.LogInformation("GetEmployeesByDateRangeAsync completed - Total employees: {Count}", allEmployees.Count);
            return allEmployees;
        }
```
